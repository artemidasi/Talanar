import { MemoryRouter } from "react-router";

import { afterEach, describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";

import { audienceStore } from "@/entities/audience";
import { authStore } from "@/entities/auth";

import { AboutPage } from "./aboutPage";

afterEach(() => {
  audienceStore.setAudience("individual");
  authStore.user = null;
});

describe("AboutPage", () => {
  it("hides the master section from guests", () => {
    render(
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
    authStore.user = {
      id: "user-1",
      login: "master",
      email: "master@example.com",
      createdAt: new Date().toISOString(),
    };

    render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "О мастере" }),
    ).toBeTruthy();
  });

  it("switches to the legal audience placeholder and back", () => {
    audienceStore.setAudience("legal");

    render(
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
