import { describe, expect, it } from "vitest";
import { evaluateExpression } from "./evaluate";

describe("evaluateExpression", () => {
  it("evaluates basic arithmetic and operator precedence", () => {
    expect(evaluateExpression("2+3*4")).toEqual({
      ok: true,
      value: "14",
      error: "",
    });
    expect(evaluateExpression("(2+3)*4")).toEqual({
      ok: true,
      value: "20",
      error: "",
    });
    expect(evaluateExpression("10-3-2")).toEqual({
      ok: true,
      value: "5",
      error: "",
    });
    expect(evaluateExpression("20/4/2")).toEqual({
      ok: true,
      value: "2.5",
      error: "",
    });
  });

  it("handles decimal precision without IEEE-754 artifacts", () => {
    expect(evaluateExpression("0.1+0.2")).toEqual({
      ok: true,
      value: "0.3",
      error: "",
    });
    expect(evaluateExpression("0.3-0.1")).toEqual({
      ok: true,
      value: "0.2",
      error: "",
    });
    expect(evaluateExpression("1.005*100")).toEqual({
      ok: true,
      value: "100.5",
      error: "",
    });
    expect(evaluateExpression("0.1*0.2")).toEqual({
      ok: true,
      value: "0.02",
      error: "",
    });
  });

  it("treats leading zeros as base-10, not octal", () => {
    expect(evaluateExpression("010+2")).toEqual({
      ok: true,
      value: "12",
      error: "",
    });
  });

  it("supports unary signs, display operators, and percentages", () => {
    expect(evaluateExpression("-5+8")).toEqual({
      ok: true,
      value: "3",
      error: "",
    });
    expect(evaluateExpression("5*-2")).toEqual({
      ok: true,
      value: "-10",
      error: "",
    });
    expect(evaluateExpression("6×7÷2")).toEqual({
      ok: true,
      value: "21",
      error: "",
    });
    expect(evaluateExpression("50%")).toEqual({
      ok: true,
      value: "0.5",
      error: "",
    });
    expect(evaluateExpression("200*10%")).toEqual({
      ok: true,
      value: "20",
      error: "",
    });
  });

  it("rounds repeating decimals cleanly and formats extreme numbers", () => {
    expect(evaluateExpression("(1/3)*3")).toEqual({
      ok: true,
      value: "1",
      error: "",
    });
    expect(evaluateExpression("1/3")).toEqual({
      ok: true,
      value: "0.333333333333",
      error: "",
    });
    expect(evaluateExpression("1000000000000000*10")).toEqual({
      ok: true,
      value: "1e+16",
      error: "",
    });
    expect(evaluateExpression("0.0000000001*0.1")).toEqual({
      ok: true,
      value: "1e-11",
      error: "",
    });
    expect(evaluateExpression("1e+16+1e+16")).toEqual({
      ok: true,
      value: "2e+16",
      error: "",
    });
  });

  it("rejects division by zero and malformed or unsafe expressions", () => {
    expect(evaluateExpression("1/0")).toEqual({
      ok: false,
      value: "",
      error: "Cannot divide by zero",
    });
    expect(evaluateExpression("0/0")).toEqual({
      ok: false,
      value: "",
      error: "Cannot divide by zero",
    });
    expect(evaluateExpression("")).toEqual({
      ok: false,
      value: "",
      error: "Enter an expression",
    });
    expect(evaluateExpression("5+")).toEqual({
      ok: false,
      value: "",
      error: "Incomplete expression",
    });
    expect(evaluateExpression("(2+3")).toEqual({
      ok: false,
      value: "",
      error: "Unclosed parenthesis",
    });
    expect(evaluateExpression("alert(1)")).toEqual({
      ok: false,
      value: "",
      error: "Invalid character",
    });
  });
});
