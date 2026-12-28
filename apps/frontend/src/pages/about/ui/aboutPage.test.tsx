import { MemoryRouter } from "react-router";

import { afterEach, describe, expect, it } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react";

import { renderWithQuery } from "@/app/testing/renderWithQuery";

import { audienceStore } from "@/entities/audience";
import type { AuthUser } from "@/entities/auth";

import { AboutPage } from "./aboutPage";

const authorizedUser: AuthUser = {
  id: "user-1",
  login: "master",
  email: "master@example.com",
  createdAt: new Date().toISOString(),
};

afterEach(() => {
  audienceStore.setAudience("individual");
});

describe("AboutPage", () => {
  it("hides the master section from guests", () => {
    renderWithQuery(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Настольные ролевые игры в мире Таланар",
    );
    expect(
      screen.queryByRole("heading", { level: 2, name: "О мастере" }),
    ).toBeNull();
  });

  it("renders the master section for an authorized user", () => {
    renderWithQuery(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
      { user: authorizedUser },
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "О мастере" }),
    ).toBeTruthy();
  });

  it("switches to the legal audience placeholder and back", () => {
    audienceStore.setAudience("legal");

    renderWithQuery(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Версия для юридических лиц скоро появится",
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Вернуться в версию для частных лиц",
      }),
    );

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Настольные ролевые игры в мире Таланар",
    );
  });
});
