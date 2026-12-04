import { useEffect, useReducer } from "react";
import { INITIAL_STATE, calculatorReducer } from "../utils/calculatorState";
import { formatDisplayExpression } from "../utils/formatters";

const BUTTONS = [
  {
    label: "C",
    ariaLabel: "Clear all",
    action: { type: "CLEAR" },
    variant: "utility",
  },
  {
    label: "+/-",
    ariaLabel: "Toggle sign",
    action: { type: "TOGGLE_SIGN" },
    variant: "utility",
  },
  {
    label: "%",
    ariaLabel: "Percent",
    action: { type: "PERCENT" },
    variant: "utility",
  },
  {
    label: "÷",
    ariaLabel: "Divide",
    action: { type: "OPERATOR", value: "/" },
    variant: "operator",
  },
  {
    label: "7",
    action: { type: "DIGIT", value: "7" },
    variant: "digit",
  },
  {
    label: "8",
    action: { type: "DIGIT", value: "8" },
    variant: "digit",
  },
  {
    label: "9",
    action: { type: "DIGIT", value: "9" },
    variant: "digit",
  },
  {
    label: "×",
    ariaLabel: "Multiply",
    action: { type: "OPERATOR", value: "*" },
    variant: "operator",
  },
  {
    label: "4",
    action: { type: "DIGIT", value: "4" },
    variant: "digit",
  },
  {
    label: "5",
    action: { type: "DIGIT", value: "5" },
    variant: "digit",
  },
  {
    label: "6",
    action: { type: "DIGIT", value: "6" },
    variant: "digit",
  },
  {
    label: "−",
    ariaLabel: "Subtract",
    action: { type: "OPERATOR", value: "-" },
    variant: "operator",
  },
  {
    label: "1",
    action: { type: "DIGIT", value: "1" },
    variant: "digit",
  },
  {
    label: "2",
    action: { type: "DIGIT", value: "2" },
    variant: "digit",
  },
  {
    label: "3",
    action: { type: "DIGIT", value: "3" },
    variant: "digit",
  },
  {
    label: "+",
    ariaLabel: "Add",
    action: { type: "OPERATOR", value: "+" },
    variant: "operator",
  },
  {
    label: "⌫",
    ariaLabel: "Backspace",
    action: { type: "BACKSPACE" },
    variant: "utility",
  },
  {
    label: "0",
    action: { type: "DIGIT", value: "0" },
    variant: "digit",
  },
  {
    label: ".",
    ariaLabel: "Decimal point",
    action: { type: "DECIMAL" },
    variant: "digit",
  },
  {
    label: "=",
    ariaLabel: "Equals",
    action: { type: "EVALUATE" },
    variant: "equals",
  },
];

const VARIANT_CLASSES = {
  digit:
    "bg-slate-100 text-slate-900 hover:bg-slate-200 active:bg-slate-300",
  utility:
    "bg-slate-200 text-slate-800 hover:bg-slate-300 active:bg-slate-400",
  operator:
    "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 active:bg-indigo-200",
  equals:
    "bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800",
};

const Calculator = ({
  state: externalState,
  dispatch: externalDispatch,
  isActive = true,
}) => {
  const [localState, localDispatch] = useReducer(
    calculatorReducer,
    INITIAL_STATE
  );
  const state = externalState ?? localState;
  const dispatch = externalDispatch ?? localDispatch;

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const { key } = event;

      if (key >= "0" && key <= "9") {
        dispatch({ type: "DIGIT", value: key });
        return;
      }

      if (key === ".") {
        dispatch({ type: "DECIMAL" });
        return;
      }

      if (key === "+" || key === "-" || key === "*" || key === "/") {
        if (key === "/") {
          event.preventDefault();
        }
        dispatch({ type: "OPERATOR", value: key });
        return;
      }

      if (key === "%") {
        dispatch({ type: "PERCENT" });
        return;
      }

      if (key === "(" || key === ")") {
        dispatch({ type: "PAREN", value: key });
        return;
      }

      if (key === "Backspace") {
        event.preventDefault();
        dispatch({ type: "BACKSPACE" });
        return;
      }

      if (key === "Escape" || key === "Delete") {
        event.preventDefault();
        dispatch({ type: "CLEAR" });
        return;
      }

      if (key === "=") {
        event.preventDefault();
        dispatch({ type: "EVALUATE" });
        return;
      }

      if (key === "Enter") {
        // Allow focused keypad buttons to activate natively on Enter
        if (document.activeElement?.tagName === "BUTTON") {
          return;
        }
        event.preventDefault();
        dispatch({ type: "EVALUATE" });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dispatch, isActive]);

  const displayExpression = formatDisplayExpression(state.expression);

  return (
    <section aria-label="Calculator">
      <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
        <input
          type="text"
          readOnly
          aria-label="Calculator expression"
          placeholder="0"
          value={displayExpression}
          className="w-full bg-transparent text-right font-mono text-lg text-slate-700 placeholder:text-slate-400 focus:outline-none"
        />
        <output
          aria-live="polite"
          aria-atomic="true"
          className="mt-1 flex min-h-[2.75rem] w-full items-center justify-end overflow-x-auto text-right font-mono tabular-nums"
        >
          {state.error ? (
            <span role="alert" className="text-sm font-medium text-rose-600">
              {state.error}
            </span>
          ) : (
            <span className="text-3xl font-semibold tracking-tight text-slate-900">
              {state.result || (state.expression ? "" : "0")}
            </span>
          )}
        </output>
      </div>

      <div className="grid grid-cols-4 gap-2.5" role="group" aria-label="Keypad">
        {BUTTONS.map((btn) => (
          <button
            key={btn.label}
            type="button"
            aria-label={btn.ariaLabel}
            onClick={() => dispatch(btn.action)}
            className={`flex h-14 cursor-pointer select-none items-center justify-center rounded-2xl text-xl font-medium tabular-nums transition-colors touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${VARIANT_CLASSES[btn.variant]}`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </section>
  );
};

export default Calculator;
