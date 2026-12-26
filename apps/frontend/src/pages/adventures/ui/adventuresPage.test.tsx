import { describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";

import { AdventuresPage } from "./adventuresPage";

describe("AdventuresPage", () => {
  it("shows public adventures and filters them by status", () => {
    render(<AdventuresPage />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Приключения",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Тени старого города" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Пепел забытого королевства",
      }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Идёт набор" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Тени старого города" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", {
        level: 2,
        name: "Пепел забытого королевства",
      }),
    ).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Идут сейчас" }));

    expect(
      screen.queryByRole("heading", { level: 2, name: "Тени старого города" }),
    ).toBeNull();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Пепел забытого королевства",
      }),
    ).toBeTruthy();
  });
});
