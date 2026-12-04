import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("App & History page", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders Calculator heading and empty history state", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Calculator" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "History" }));

    expect(
      screen.getByRole("region", { name: "Calculation history" })
    ).toBeInTheDocument();
    expect(screen.getByText("No calculations yet")).toBeInTheDocument();
  });

  it("records evaluated calculations, reloads an entry, and supports deletion/clearing", () => {
    render(<App />);

    fireEvent.keyDown(window, { key: "4" });
    fireEvent.keyDown(window, { key: "*" });
    fireEvent.keyDown(window, { key: "5" });
    fireEvent.keyDown(window, { key: "Enter" });

    fireEvent.keyDown(window, { key: "9" });
    fireEvent.keyDown(window, { key: "+" });
    fireEvent.keyDown(window, { key: "1" });
    fireEvent.keyDown(window, { key: "Enter" });

    // Switch to History page
    fireEvent.click(screen.getByRole("button", { name: "History (2)" }));

    // Keyboard shortcuts should not mutate calculator state while on History page
    fireEvent.keyDown(window, { key: "Escape" });

    expect(
      screen.getByRole("button", { name: "Use 9+1 equals 10" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Use 4×5 equals 20" })
    ).toBeInTheDocument();

    // Selecting an older entry loads it into the calculator and switches back
    fireEvent.click(screen.getByRole("button", { name: "Use 4×5 equals 20" }));
    expect(
      screen.getByRole("textbox", { name: "Calculator expression" })
    ).toHaveValue("4×5");
    expect(screen.getByRole("status")).toHaveTextContent("20");

    // Delete a single entry and clear remaining
    fireEvent.click(screen.getByRole("button", { name: "History (2)" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete 9+1" }));
    expect(
      screen.queryByRole("button", { name: "Use 9+1 equals 10" })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.getByText("No calculations yet")).toBeInTheDocument();
  });

  it("does not record failed evaluations into history", () => {
    render(<App />);

    fireEvent.keyDown(window, { key: "5" });
    fireEvent.keyDown(window, { key: "/" });
    fireEvent.keyDown(window, { key: "0" });
    fireEvent.keyDown(window, { key: "Enter" });

    expect(screen.getByRole("alert")).toHaveTextContent("Cannot divide by zero");

    fireEvent.click(screen.getByRole("button", { name: "History" }));
    expect(screen.getByText("No calculations yet")).toBeInTheDocument();
  });
});
