import { describe, expect, it } from "vitest";
import { INITIAL_STATE, calculatorReducer } from "./calculatorState";

const applyActions = (actions, initial = INITIAL_STATE) =>
  actions.reduce(calculatorReducer, initial);

describe("calculatorReducer", () => {
  it("prevents leading multiple zeros and duplicate decimals", () => {
    const state = applyActions([
      { type: "DIGIT", value: "0" },
      { type: "DIGIT", value: "0" },
      { type: "DIGIT", value: "5" },
      { type: "DECIMAL" },
      { type: "DIGIT", value: "2" },
      { type: "DECIMAL" },
      { type: "DIGIT", value: "3" },
    ]);

    expect(state.expression).toBe("5.23");
  });

  it("prefixes 0 when decimal is entered at start or after operator", () => {
    const state = applyActions([
      { type: "DECIMAL" },
      { type: "DIGIT", value: "5" },
      { type: "OPERATOR", value: "+" },
      { type: "DECIMAL" },
      { type: "DIGIT", value: "2" },
    ]);

    expect(state.expression).toBe("0.5+0.2");
  });

  it("replaces consecutive binary operators and allows unary minus after * or /", () => {
    const replaced = applyActions([
      { type: "DIGIT", value: "5" },
      { type: "OPERATOR", value: "+" },
      { type: "OPERATOR", value: "*" },
      { type: "DIGIT", value: "2" },
    ]);
    expect(replaced.expression).toBe("5*2");

    const negativeDiv = applyActions([
      { type: "DIGIT", value: "8" },
      { type: "OPERATOR", value: "/" },
      { type: "OPERATOR", value: "-" },
      { type: "DIGIT", value: "2" },
      { type: "EVALUATE" },
    ]);
    expect(negativeDiv.result).toBe("-4");
  });

  it("chains operators from previous result and resets on new digit", () => {
    const afterEquals = applyActions([
      { type: "DIGIT", value: "2" },
      { type: "OPERATOR", value: "+" },
      { type: "DIGIT", value: "3" },
      { type: "EVALUATE" },
    ]);
    expect(afterEquals.result).toBe("5");

    const chained = applyActions(
      [
        { type: "OPERATOR", value: "*" },
        { type: "DIGIT", value: "4" },
        { type: "EVALUATE" },
      ],
      afterEquals
    );
    expect(chained.result).toBe("20");

    const restarted = calculatorReducer(chained, { type: "DIGIT", value: "9" });
    expect(restarted).toEqual({
      expression: "9",
      result: "",
      error: "",
      justEvaluated: false,
    });
  });

  it("toggles sign cleanly and clears stale result on backspace", () => {
    const signed = applyActions([
      { type: "DIGIT", value: "5" },
      { type: "OPERATOR", value: "+" },
      { type: "DIGIT", value: "3" },
      { type: "TOGGLE_SIGN" },
    ]);
    expect(signed.expression).toBe("5+(-3)");

    const unwrapped = calculatorReducer(signed, { type: "TOGGLE_SIGN" });
    expect(unwrapped.expression).toBe("5+3");

    const evaluated = calculatorReducer(unwrapped, { type: "EVALUATE" });
    expect(evaluated.result).toBe("8");

    const backspaced = calculatorReducer(evaluated, { type: "BACKSPACE" });
    expect(backspaced.expression).toBe("5+");
    expect(backspaced.result).toBe("");
    expect(backspaced.justEvaluated).toBe(false);
  });
});
