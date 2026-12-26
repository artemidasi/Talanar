import { MemoryRouter } from "react-router";

import { afterEach, describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";

import { audienceStore } from "@/entities/audience";
import { authStore } from "@/entities/auth";

import { AccountPage } from "./accountPage";

afterEach(() => {
  audienceStore.setAudience("individual");
  authStore.user = null;
  authStore.isInitialized = false;
  authStore.isLoading = false;
  authStore.error = null;
});

describe("AccountPage", () => {
  it("shows login form for a guest and switches to registration", async () => {
    authStore.isInitialized = true;

    render(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Личный кабинет",
    );
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Вход в аккаунт",
    );

    fireEvent.click(screen.getByRole("button", { name: "Регистрация" }));

    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Создание аккаунта",
    );
  });

  it("switches between session and character forms for an authorized user", () => {
    authStore.isInitialized = true;
    authStore.user = {
      id: "user-1",
      login: "master",
      email: "master@example.com",
      createdAt: new Date().toISOString(),
    };

    render(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Создание сессии" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { level: 2, name: "Создание персонажа" }),
    ).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Игрок" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Создание персонажа" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { level: 2, name: "Создание сессии" }),
    ).toBeNull();
  });
});
