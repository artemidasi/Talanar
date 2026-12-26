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

  it("opens account settings by default for an authorized user", () => {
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
      screen.getByRole("heading", { level: 2, name: "Настройки аккаунта" }),
    ).toBeTruthy();
    expect(screen.getByText("master@example.com")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Выйти" })).toBeTruthy();
  });

  it("switches between my adventures and my games sections", () => {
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

    fireEvent.click(screen.getByRole("link", { name: "Мои приключения" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Мои приключения" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Создать сессию" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 3, name: "Созданные игры" }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("link", { name: "Мои игры" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Мои игры" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 3, name: "Текущие приключения" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 3, name: "Присоединиться к игре" }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Все приключения" })
        .getAttribute("href"),
    ).toBe("/adventures");
  });

  it("opens my adventures from a hash link for an authorized user", () => {
    authStore.isInitialized = true;
    authStore.user = {
      id: "user-1",
      login: "master",
      email: "master@example.com",
      createdAt: new Date().toISOString(),
    };

    render(
      <MemoryRouter initialEntries={["/account#my-adventures"]}>
        <AccountPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Мои приключения" }),
    ).toBeTruthy();
  });
});
