/**
 * Safe, precision-aware mathematical expression evaluator using recursive-descent
 * parsing and scaled BigInt decimal arithmetic (no eval / new Function).
 */

const INTERNAL_DIV_SCALE = 20;
const MAX_INTERMEDIATE_SCALE = 60;
const DISPLAY_DECIMALS = 12;
const MAX_INTEGER_DIGITS = 15;
const MIN_FIXED_EXPONENT = -9;

export class CalculationError extends Error {
  constructor(message) {
    super(message);
    this.name = "CalculationError";
  }
}

const pow10 = (exp) => 10n ** BigInt(exp);

const normalizeDecimal = ({ coeff, scale }) => {
  if (coeff === 0n) {
    return { coeff: 0n, scale: 0 };
  }

  let c = coeff;
  let s = scale;

  while (s > 0 && c % 10n === 0n) {
    c /= 10n;
    s -= 1;
  }

  if (s > MAX_INTERMEDIATE_SCALE) {
    return roundDecimal({ coeff: c, scale: s }, MAX_INTERMEDIATE_SCALE);
  }

  return { coeff: c, scale: s };
};

const roundDecimal = ({ coeff, scale }, targetScale) => {
  if (scale <= targetScale) {
    return { coeff, scale };
  }
  const diff = scale - targetScale;
  const divisor = pow10(diff);
  const sign = coeff < 0n ? -1n : 1n;
  const abs = coeff < 0n ? -coeff : coeff;
  let quotient = abs / divisor;
  const remainder = abs % divisor;

  if (remainder * 2n >= divisor) {
    quotient += 1n;
  }

  return normalizeDecimal({ coeff: sign * quotient, scale: targetScale });
};

const MAX_SCI_EXPONENT = 200;

const parseNumberLiteral = (raw) => {
  const match = /^((?:\d+\.?\d*|\.\d+))(?:[eE]([+-]?\d+))?$/.exec(raw);
  if (!match) {
    throw new CalculationError("Invalid number");
  }
  const [, mantissa, expStr] = match;
  const dotIndex = mantissa.indexOf(".");
  let coeff;
  let scale;

  if (dotIndex === -1) {
    coeff = BigInt(mantissa);
    scale = 0;
  } else {
    const intPart = mantissa.slice(0, dotIndex);
    const fracPart = mantissa.slice(dotIndex + 1);
    coeff = BigInt(`${intPart}${fracPart}` || "0");
    scale = fracPart.length;
  }

  if (expStr !== undefined) {
    const exp = Number(expStr);
    if (!Number.isSafeInteger(exp) || Math.abs(exp) > MAX_SCI_EXPONENT) {
      throw new CalculationError("Number out of range");
    }
    const adjustedScale = scale - exp;
    if (adjustedScale < 0) {
      coeff *= pow10(-adjustedScale);
      scale = 0;
    } else {
      scale = adjustedScale;
    }
  }

  return normalizeDecimal({ coeff, scale });
};

const addDecimals = (a, b) => {
  const maxScale = Math.max(a.scale, b.scale);
  const ca = a.coeff * pow10(maxScale - a.scale);
  const cb = b.coeff * pow10(maxScale - b.scale);
  return normalizeDecimal({ coeff: ca + cb, scale: maxScale });
};

const subDecimals = (a, b) => {
  const maxScale = Math.max(a.scale, b.scale);
  const ca = a.coeff * pow10(maxScale - a.scale);
  const cb = b.coeff * pow10(maxScale - b.scale);
  return normalizeDecimal({ coeff: ca - cb, scale: maxScale });
};

const mulDecimals = (a, b) =>
  normalizeDecimal({
    coeff: a.coeff * b.coeff,
    scale: a.scale + b.scale,
  });

const divDecimals = (a, b) => {
  if (b.coeff === 0n) {
    throw new CalculationError("Cannot divide by zero");
  }

  const divScale = Math.max(
    INTERNAL_DIV_SCALE,
    a.scale - b.scale + INTERNAL_DIV_SCALE
  );
  const shift = divScale + b.scale - a.scale;
  const numerator = a.coeff * pow10(shift);
  const denominator = b.coeff;

  const sign = (numerator < 0n) !== (denominator < 0n) ? -1n : 1n;
  const absNum = numerator < 0n ? -numerator : numerator;
  const absDen = denominator < 0n ? -denominator : denominator;

  let quotient = absNum / absDen;
  const remainder = absNum % absDen;

  if (remainder * 2n >= absDen) {
    quotient += 1n;
  }

  return normalizeDecimal({ coeff: sign * quotient, scale: divScale });
};

const formatScientific = (dec, sigFracDigits = 10) => {
  const sign = dec.coeff < 0n ? "-" : "";
  const absDigits = (dec.coeff < 0n ? -dec.coeff : dec.coeff).toString();
  let exponent = absDigits.length - dec.scale - 1;

  const maxDigits = sigFracDigits + 1;
  let sig = absDigits;
  if (sig.length > maxDigits) {
    const keep = sig.slice(0, maxDigits);
    const nextDigit = Number(sig[maxDigits]);
    let rounded = BigInt(keep) + (nextDigit >= 5 ? 1n : 0n);
    let roundedStr = rounded.toString();
    if (roundedStr.length > maxDigits) {
      exponent += 1;
      roundedStr = roundedStr.slice(0, maxDigits);
    }
    sig = roundedStr;
  }

  const lead = sig[0];
  const rest = sig.slice(1).replace(/0+$/, "");
  const mantissa = rest ? `${lead}.${rest}` : lead;
  const expSign = exponent >= 0 ? "+" : "";
  return `${sign}${mantissa}e${expSign}${exponent}`;
};

export const formatDecimal = (dec) => {
  const normalized = normalizeDecimal(dec);
  if (normalized.coeff === 0n) {
    return "0";
  }

  const rawDigits = (
    normalized.coeff < 0n ? -normalized.coeff : normalized.coeff
  ).toString();
  const rawExponent = rawDigits.length - normalized.scale - 1;

  // Use scientific notation before fixed-scale rounding so tiny values aren't rounded to 0
  if (rawExponent >= MAX_INTEGER_DIGITS || rawExponent < MIN_FIXED_EXPONENT) {
    return formatScientific(normalized);
  }

  const rounded = roundDecimal(normalized, DISPLAY_DECIMALS);
  if (rounded.coeff === 0n) {
    return "0";
  }

  const sign = rounded.coeff < 0n ? "-" : "";
  const digits = (rounded.coeff < 0n ? -rounded.coeff : rounded.coeff).toString();
  const scale = rounded.scale;
  const exponent = digits.length - scale - 1;

  if (exponent >= MAX_INTEGER_DIGITS) {
    return formatScientific(rounded);
  }

  if (scale === 0) {
    return `${sign}${digits}`;
  }

  if (digits.length <= scale) {
    const zeros = "0".repeat(scale - digits.length);
    return `${sign}0.${zeros}${digits}`;
  }

  const splitIndex = digits.length - scale;
  const intPart = digits.slice(0, splitIndex);
  const fracPart = digits.slice(splitIndex);
  return `${sign}${intPart}.${fracPart}`;
};

const normalizeOperators = (expr) =>
  expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/\s+/g, "");

const tokenize = (input) => {
  const tokens = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if ((ch >= "0" && ch <= "9") || ch === ".") {
      let end = i;
      let sawDot = false;
      while (end < input.length) {
        const cur = input[end];
        if (cur >= "0" && cur <= "9") {
          end += 1;
        } else if (cur === ".") {
          if (sawDot) {
            throw new CalculationError("Invalid number");
          }
          sawDot = true;
          end += 1;
        } else {
          break;
        }
      }
      const mantissa = input.slice(i, end);
      if (mantissa === ".") {
        throw new CalculationError("Invalid number");
      }

      // Optional scientific notation exponent (e.g. 1.5e+18 or 1e-10)
      if (end < input.length && (input[end] === "e" || input[end] === "E")) {
        let expEnd = end + 1;
        if (input[expEnd] === "+" || input[expEnd] === "-") {
          expEnd += 1;
        }
        const expDigitsStart = expEnd;
        while (expEnd < input.length && input[expEnd] >= "0" && input[expEnd] <= "9") {
          expEnd += 1;
        }
        if (expEnd === expDigitsStart) {
          throw new CalculationError("Invalid number");
        }
        end = expEnd;
      }

      const raw = input.slice(i, end);
      tokens.push({ type: "NUMBER", value: parseNumberLiteral(raw) });
      i = end;
      continue;
    }

    if ("+-*/()%".includes(ch)) {
      tokens.push({ type: "OP", value: ch });
      i += 1;
      continue;
    }

    throw new CalculationError("Invalid character");
  }

  return tokens;
};

/**
 * Evaluates a mathematical expression string and returns `{ ok, value, error }`.
 * Supports +, -, *, /, unary +/-, parentheses, decimals, and postfix %.
 */
export const evaluateExpression = (rawExpression) => {
  const normalized = normalizeOperators(String(rawExpression ?? ""));

  if (!normalized) {
    return { ok: false, value: "", error: "Enter an expression" };
  }

  try {
    const tokens = tokenize(normalized);
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseExpression = () => {
      let left = parseTerm();
      while (peek()?.type === "OP" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseTerm();
        left = op === "+" ? addDecimals(left, right) : subDecimals(left, right);
      }
      return left;
    };

    const parseTerm = () => {
      let left = parseUnary();
      while (peek()?.type === "OP" && (peek().value === "*" || peek().value === "/")) {
        const op = consume().value;
        const right = parseUnary();
        left = op === "*" ? mulDecimals(left, right) : divDecimals(left, right);
      }
      return left;
    };

    const parseUnary = () => {
      if (peek()?.type === "OP" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const operand = parseUnary();
        return op === "-"
          ? normalizeDecimal({ coeff: -operand.coeff, scale: operand.scale })
          : operand;
      }
      return parsePostfix();
    };

    const parsePostfix = () => {
      let value = parsePrimary();
      while (peek()?.type === "OP" && peek().value === "%") {
        consume();
        value = divDecimals(value, { coeff: 100n, scale: 0 });
      }
      return value;
    };

    const parsePrimary = () => {
      const token = peek();
      if (!token) {
        throw new CalculationError("Incomplete expression");
      }

      if (token.type === "NUMBER") {
        consume();
        return token.value;
      }

      if (token.type === "OP" && token.value === "(") {
        consume();
        const inner = parseExpression();
        if (peek()?.type !== "OP" || peek().value !== ")") {
          throw new CalculationError("Unclosed parenthesis");
        }
        consume();
        return inner;
      }

      throw new CalculationError("Invalid expression");
    };

    const result = parseExpression();
    if (pos < tokens.length) {
      throw new CalculationError("Invalid expression");
    }

    return { ok: true, value: formatDecimal(result), error: "" };
  } catch (err) {
    if (err instanceof CalculationError) {
      return { ok: false, value: "", error: err.message };
    }
    return { ok: false, value: "", error: "Invalid expression" };
  }
};
