import { evaluateExpression } from "./evaluate";

export const INITIAL_STATE = {
  expression: "",
  result: "",
  error: "",
  justEvaluated: false,
};

const OPERATORS = new Set(["+", "-", "*", "/"]);

const lastChar = (str) => (str.length > 0 ? str[str.length - 1] : "");

const getCurrentNumberSegment = (expr) => {
  const match = /[0-9.]+$/.exec(expr);
  return match ? match[0] : "";
};

const countUnclosedParens = (expr) => {
  let depth = 0;
  for (const ch of expr) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
  }
  return depth;
};

const toggleSignInExpression = (expr) => {
  if (!expr) {
    return "-";
  }
  if (expr === "-") {
    return "";
  }

  // Case 1: entire expression is a signed/unsigned literal at the start: "-123" or "123"
  const rootSigned = /^(-?)(\d+\.?\d*|\.\d+)$/.exec(expr);
  if (rootSigned) {
    const [, sign, num] = rootSigned;
    return sign ? num : `-${num}`;
  }

  // Case 2: trailing wrapped negative "(-123)" -> "123"
  const wrappedMatch = /\(-(\d+\.?\d*|\.\d+)\)$/.exec(expr);
  if (wrappedMatch) {
    const prefix = expr.slice(0, wrappedMatch.index);
    return `${prefix}${wrappedMatch[1]}`;
  }

  // Case 3: trailing number after operator/paren -> wrap as "(-123)"
  const trailingNum = /(\d+\.?\d*|\.\d+)$/.exec(expr);
  if (trailingNum) {
    const prefix = expr.slice(0, trailingNum.index);
    return `${prefix}(-${trailingNum[1]})`;
  }

  return expr;
};

export const calculatorReducer = (state, action) => {
  switch (action.type) {
    case "CLEAR":
      return INITIAL_STATE;

    case "DIGIT": {
      const digit = action.value;
      if (state.justEvaluated) {
        return {
          expression: digit,
          result: "",
          error: "",
          justEvaluated: false,
        };
      }

      const prev = state.expression;
      const tail = lastChar(prev);

      if (tail === ")" || tail === "%") {
        return {
          ...state,
          expression: `${prev}*${digit}`,
          result: "",
          error: "",
        };
      }

      const currentSegment = getCurrentNumberSegment(prev);
      if (currentSegment === "0") {
        if (digit === "0") {
          return { ...state, error: "" };
        }
        return {
          ...state,
          expression: `${prev.slice(0, -1)}${digit}`,
          result: "",
          error: "",
        };
      }

      return {
        ...state,
        expression: `${prev}${digit}`,
        result: "",
        error: "",
      };
    }

    case "DECIMAL": {
      if (state.justEvaluated) {
        return {
          expression: "0.",
          result: "",
          error: "",
          justEvaluated: false,
        };
      }

      const prev = state.expression;
      const tail = lastChar(prev);

      if (tail === ")" || tail === "%") {
        return {
          ...state,
          expression: `${prev}*0.`,
          result: "",
          error: "",
        };
      }

      const currentSegment = getCurrentNumberSegment(prev);
      if (currentSegment.includes(".")) {
        return { ...state, error: "" };
      }

      const addition = currentSegment === "" ? "0." : ".";
      return {
        ...state,
        expression: `${prev}${addition}`,
        result: "",
        error: "",
      };
    }

    case "OPERATOR": {
      const op = action.value;
      if (!OPERATORS.has(op)) {
        return state;
      }

      if (state.justEvaluated) {
        if (!state.error && state.result) {
          return {
            expression: `${state.result}${op}`,
            result: "",
            error: "",
            justEvaluated: false,
          };
        }
        return {
          expression: op === "-" ? "-" : "",
          result: "",
          error: "",
          justEvaluated: false,
        };
      }

      const prev = state.expression;
      const tail = lastChar(prev);

      if (prev === "" || tail === "(") {
        if (op === "-") {
          return { ...state, expression: `${prev}-`, result: "", error: "" };
        }
        return state;
      }

      if (OPERATORS.has(tail)) {
        // Allow unary minus right after * or / (e.g. 5*-2)
        if (op === "-" && (tail === "*" || tail === "/")) {
          return { ...state, expression: `${prev}-`, result: "", error: "" };
        }
        const stripped = prev.replace(/[+\-*/]+$/, "");
        if (stripped === "" || lastChar(stripped) === "(") {
          return op === "-"
            ? { ...state, expression: `${stripped}-`, result: "", error: "" }
            : state;
        }
        return {
          ...state,
          expression: `${stripped}${op}`,
          result: "",
          error: "",
        };
      }

      return {
        ...state,
        expression: `${prev}${op}`,
        result: "",
        error: "",
      };
    }

    case "PERCENT": {
      if (state.justEvaluated && state.result && !state.error) {
        const evaluated = evaluateExpression(`${state.result}%`);
        if (evaluated.ok) {
          return {
            expression: `${state.result}%`,
            result: evaluated.value,
            error: "",
            justEvaluated: true,
          };
        }
      }

      const prev = state.expression;
      const tail = lastChar(prev);
      if ((tail >= "0" && tail <= "9") || tail === ")") {
        return {
          ...state,
          expression: `${prev}%`,
          result: "",
          error: "",
          justEvaluated: false,
        };
      }
      return state;
    }

    case "TOGGLE_SIGN": {
      if (state.justEvaluated && state.result && !state.error) {
        const toggled = state.result.startsWith("-")
          ? state.result.slice(1)
          : state.result === "0"
            ? "0"
            : `-${state.result}`;
        return {
          expression: toggled,
          result: "",
          error: "",
          justEvaluated: false,
        };
      }

      return {
        ...state,
        expression: toggleSignInExpression(state.expression),
        result: "",
        error: "",
      };
    }

    case "PAREN": {
      const paren = action.value;
      if (paren === "(") {
        if (state.justEvaluated) {
          return {
            expression: "(",
            result: "",
            error: "",
            justEvaluated: false,
          };
        }
        const prev = state.expression;
        const tail = lastChar(prev);
        const needsMul =
          (tail >= "0" && tail <= "9") || tail === ")" || tail === "%";
        return {
          ...state,
          expression: `${prev}${needsMul ? "*(" : "("}`,
          result: "",
          error: "",
        };
      }

      if (paren === ")") {
        const prev = state.expression;
        const tail = lastChar(prev);
        const canClose =
          countUnclosedParens(prev) > 0 &&
          ((tail >= "0" && tail <= "9") || tail === ")" || tail === "%");
        if (!canClose) {
          return state;
        }
        return {
          ...state,
          expression: `${prev})`,
          result: "",
          error: "",
          justEvaluated: false,
        };
      }

      return state;
    }

    case "BACKSPACE": {
      if (!state.expression) {
        return state;
      }
      return {
        ...state,
        expression: state.expression.slice(0, -1),
        result: "",
        error: "",
        justEvaluated: false,
      };
    }

    case "EVALUATE": {
      if (!state.expression) {
        return state;
      }
      const evaluated = evaluateExpression(state.expression);
      if (evaluated.ok) {
        return {
          ...state,
          result: evaluated.value,
          error: "",
          justEvaluated: true,
        };
      }
      return {
        ...state,
        result: "",
        error: evaluated.error,
        justEvaluated: false,
      };
    }

    case "LOAD_ENTRY":
      return {
        expression: action.expression,
        result: action.result,
        error: "",
        justEvaluated: true,
      };

    default:
      return state;
  }
};
