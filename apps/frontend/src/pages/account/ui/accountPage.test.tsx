import { MemoryRouter } from "react-router";

import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";

import { renderWithQuery } from "@/app/testing/renderWithQuery";

import { audienceStore } from "@/entities/audience";
import type { AuthUser } from "@/entities/auth";
import { CHARACTER_STORAGE_KEY, characterStore } from "@/entities/character";
import type { Session } from "@/entities/session";
import { sessionApi } from "@/entities/session/api/session.api";

import { AccountPage } from "..";

const authorizedUser: AuthUser = {
  id: "user-1",
  login: "master",
  email: "master@example.com",
  createdAt: new Date().toISOString(),
};

afterEach(() => {
  audienceStore.setAudience("individual");
  characterStore.characters = [];
  window.localStorage.removeItem(CHARACTER_STORAGE_KEY);
  jest.restoreAllMocks();
});

const existingSession: Session = {
  id: "session-1",
  masterId: authorizedUser.id,
  format: "campaign",
  title: "Старое название",
  description: "Описание сессии",
  maxPlayers: 4,
  plannedSessions: 4,
  players: [],
  startDate: "2027-02-01",
  endDate: "2027-04-01",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("AccountPage", () => {
  it("shows login form for a guest and switches to registration", async () => {
    renderWithQuery(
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
    renderWithQuery(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
      { user: authorizedUser },
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Настройки аккаунта" }),
    ).toBeTruthy();

    const loginField = screen.getByLabelText("Логин") as HTMLInputElement;
    const emailField = screen.getByLabelText("Почта") as HTMLInputElement;

    expect(loginField.value).toBe("master");
    expect(loginField.disabled).toBe(true);
    expect(emailField.value).toBe("master@example.com");
    expect(emailField.disabled).toBe(true);
    expect(
      (
        screen.getByRole("button", {
          name: "Редактировать данные",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    expect(screen.getByRole("button", { name: "Выйти" })).toBeTruthy();
  });

  it("shows and hides the password while typing", () => {
    renderWithQuery(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
    );

    const passwordInput = screen.getByLabelText(/^Пароль/) as HTMLInputElement;
    expect(passwordInput.type).toBe("password");

    fireEvent.click(screen.getByRole("button", { name: "Показать пароль" }));
    expect(passwordInput.type).toBe("text");

    fireEvent.click(screen.getByRole("button", { name: "Скрыть пароль" }));
    expect(passwordInput.type).toBe("password");
  });

  it("shows created characters in the characters section", () => {
    characterStore.addCharacter({
      name: "Лира Ветреная",
      race: "elf",
      characterClass: "ranger",
      backstory: "Искательница приключений.",
    });

    renderWithQuery(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
      { user: authorizedUser },
    );

    fireEvent.click(screen.getByRole("tab", { name: "Персонажи" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Персонажи" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 4, name: "Лира Ветреная" }),
    ).toBeTruthy();
    expect(screen.getByText("Эльф")).toBeTruthy();
    expect(screen.getByText("Следопыт")).toBeTruthy();
    expect(screen.getByText("Искательница приключений.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Создать персонажа" }));

    expect(
      screen.getByRole("heading", { name: "Новый персонаж" }),
    ).toBeTruthy();
  });

  it("switches between my adventures and my games sections", () => {
    renderWithQuery(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
      { user: authorizedUser },
    );

    fireEvent.click(screen.getByRole("tab", { name: "Мои приключения" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Мои приключения" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Создать" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 3, name: "Созданные игры" }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Мои игры" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Мои игры" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 3, name: "Текущие приключения" }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Присоединиться к игре" })
        .getAttribute("href"),
    ).toBe("/adventures?status=recruiting");
  });

  it("shows the planned sessions field in the create form and enables it for a campaign", async () => {
    jest.spyOn(sessionApi, "list").mockResolvedValue({ sessions: [] });

    renderWithQuery(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
      { user: authorizedUser },
    );

    fireEvent.click(screen.getByRole("tab", { name: "Мои приключения" }));
    fireEvent.click(await screen.findByRole("button", { name: "Создать" }));

    const players = screen.getByRole("textbox", {
      name: "Количество игроков",
    }) as HTMLInputElement;
    const plannedSessions = screen.getByRole("textbox", {
      name: "Количество встреч",
    }) as HTMLInputElement;

    expect(players.value).toBe("4");
    fireEvent.change(players, { target: { value: "12" } });
    expect(players.value).toBe("12");

    expect(plannedSessions.disabled).toBe(true);
    expect(screen.getByText("Доступно только для кампании.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Ваншот/ }));

    expect(plannedSessions.disabled).toBe(true);
    expect(plannedSessions.value).toBe("1");
    expect(screen.getByText("Для ваншота всегда одна встреча.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Кампейн/ }));

    expect(plannedSessions.disabled).toBe(false);
    expect(plannedSessions.value).toBe("4");
    expect(
      screen.getByText("Сколько встреч планируется в кампании."),
    ).toBeTruthy();

    fireEvent.change(plannedSessions, { target: { value: "25" } });
    expect(plannedSessions.value).toBe("25");
  });

  it("opens my adventures from a hash link for an authorized user", () => {
    renderWithQuery(
      <MemoryRouter initialEntries={["/account#my-adventures"]}>
        <AccountPage />
      </MemoryRouter>,
      { user: authorizedUser },
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Мои приключения" }),
    ).toBeTruthy();
  });

  it("opens the edit form with session data and updates the list after save", async () => {
    jest.spyOn(sessionApi, "list").mockResolvedValue({
      sessions: [existingSession],
    });
    const updateSpy = jest
      .spyOn(sessionApi, "update")
      .mockImplementation(async (_sessionId, payload) => ({
        session: {
          ...existingSession,
          ...payload,
          updatedAt: new Date().toISOString(),
        },
      }));

    renderWithQuery(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
      { user: authorizedUser },
    );

    fireEvent.click(screen.getByRole("tab", { name: "Мои приключения" }));

    expect(
      await screen.findByRole("heading", {
        level: 4,
        name: "Старое название",
      }),
    ).toBeTruthy();
    expect(screen.queryByText("Создана")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Редактировать" }));

    const titleInput = await screen.findByDisplayValue("Старое название");
    expect(
      (screen.getByLabelText(/Дата начала/) as HTMLInputElement).value,
    ).toBe("2027-02-01");
    expect(
      (screen.getByLabelText(/Дата окончания/) as HTMLInputElement).value,
    ).toBe("2027-04-01");

    fireEvent.change(titleInput, { target: { value: "Новое название" } });
    fireEvent.click(
      screen.getByRole("button", { name: "Сохранить изменения" }),
    );

    expect(
      await screen.findByRole("heading", {
        level: 4,
        name: "Новое название",
      }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { level: 4, name: "Старое название" }),
    ).toBeNull();
    expect(updateSpy).toHaveBeenCalledWith(
      existingSession.id,
      expect.objectContaining({
        title: "Новое название",
        startDate: "2027-02-01",
        endDate: "2027-04-01",
      }),
    );
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(screen.getByText("Изменения сохранены.")).toBeTruthy();
    });
  });

  it("closes the create modal and shows a notification after creating a session", async () => {
    jest.spyOn(sessionApi, "list").mockResolvedValue({ sessions: [] });
    const createSpy = jest
      .spyOn(sessionApi, "create")
      .mockImplementation(async (payload) => ({
        session: {
          ...payload,
          id: "new-session",
          masterId: authorizedUser.id,
          players: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }));

    renderWithQuery(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
      { user: authorizedUser },
    );

    fireEvent.click(screen.getByRole("tab", { name: "Мои приключения" }));
    fireEvent.click(await screen.findByRole("button", { name: "Создать" }));
    fireEvent.click(screen.getByRole("button", { name: /Ваншот/ }));
    fireEvent.change(screen.getByLabelText(/Название/), {
      target: { value: "Новое приключение" },
    });
    fireEvent.change(screen.getByLabelText(/Дата начала/), {
      target: { value: "2027-03-01" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Создать сессию" }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Новое приключение" }),
      );
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    expect(screen.getByText("Сессия создана.")).toBeTruthy();
    expect(screen.queryByText("Черновик сессии готов")).toBeNull();
    expect(
      await screen.findByRole("heading", {
        level: 4,
        name: "Новое приключение",
      }),
    ).toBeTruthy();
  });

  it("deletes a session only after the second confirmation", async () => {
    jest.spyOn(sessionApi, "list").mockResolvedValue({
      sessions: [existingSession],
    });
    const removeSpy = jest
      .spyOn(sessionApi, "remove")
      .mockResolvedValue(undefined);

    renderWithQuery(
      <MemoryRouter initialEntries={["/account"]}>
        <AccountPage />
      </MemoryRouter>,
      { user: authorizedUser },
    );

    fireEvent.click(screen.getByRole("tab", { name: "Мои приключения" }));

    expect(
      await screen.findByRole("heading", {
        level: 4,
        name: "Старое название",
      }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

    const dialog = await screen.findByRole("dialog");
    expect(removeSpy).not.toHaveBeenCalled();
    expect(within(dialog).getByText(/Старое название/)).toBeTruthy();

    fireEvent.click(within(dialog).getByRole("button", { name: "Удалить" }));

    await waitFor(() => {
      expect(removeSpy).toHaveBeenCalledWith(existingSession.id);
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    expect(screen.getByText("Сессия удалена.")).toBeTruthy();
    await waitFor(() => {
      expect(screen.queryByText("Старое название")).toBeNull();
    });
  });
});
