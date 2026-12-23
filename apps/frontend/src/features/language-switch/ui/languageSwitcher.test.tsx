import { afterEach, describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { setLanguage } from "@/shared/i18n";

import { LanguageSwitcher } from "./languageSwitcher";

afterEach(() => {
  setLanguage("ru");
});

describe("LanguageSwitcher", () => {
  it("changes the interface language to English", async () => {
    render(<LanguageSwitcher />);

    fireEvent.click(screen.getByRole("button", { name: "EN" }));

    await waitFor(() => {
      expect(document.documentElement.lang).toBe("en");
    });
    expect(
      screen.getByRole("button", { name: "EN" }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: "RU" }).getAttribute("aria-pressed"),
    ).toBe("false");
  });
});
