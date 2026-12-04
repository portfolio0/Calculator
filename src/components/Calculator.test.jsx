import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Calculator from "./Calculator";

describe("Calculator", () => {
  it("renders accessible expression input and output region", () => {
    render(<Calculator />);

    expect(
      screen.getByRole("textbox", { name: "Calculator expression" })
    ).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("0");
  });

  it("performs decimal calculation via button clicks", () => {
    render(<Calculator />);

    fireEvent.click(screen.getByRole("button", { name: "0" }));
    fireEvent.click(screen.getByRole("button", { name: "Decimal point" }));
    fireEvent.click(screen.getByRole("button", { name: "1" }));
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    fireEvent.click(screen.getByRole("button", { name: "0" }));
    fireEvent.click(screen.getByRole("button", { name: "Decimal point" }));
    fireEvent.click(screen.getByRole("button", { name: "2" }));
    fireEvent.click(screen.getByRole("button", { name: "Equals" }));

    expect(screen.getByRole("status")).toHaveTextContent("0.3");
  });

  it("supports keyboard input including Enter, Backspace, and Escape", () => {
    render(<Calculator />);

    fireEvent.keyDown(window, { key: "7" });
    fireEvent.keyDown(window, { key: "*" });
    fireEvent.keyDown(window, { key: "8" });
    fireEvent.keyDown(window, { key: "Enter" });

    expect(
      screen.getByRole("textbox", { name: "Calculator expression" })
    ).toHaveValue("7×8");
    expect(screen.getByRole("status")).toHaveTextContent("56");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.getByRole("textbox", { name: "Calculator expression" })
    ).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("0");
  });

  it("displays an accessible alert when dividing by zero", () => {
    render(<Calculator />);

    fireEvent.keyDown(window, { key: "9" });
    fireEvent.keyDown(window, { key: "/" });
    fireEvent.keyDown(window, { key: "0" });
    fireEvent.keyDown(window, { key: "=" });

    expect(screen.getByRole("alert")).toHaveTextContent("Cannot divide by zero");
  });
});
