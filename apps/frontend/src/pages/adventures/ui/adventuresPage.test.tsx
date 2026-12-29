import { MemoryRouter } from "react-router";

import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, screen, within } from "@testing-library/react";

import { renderWithQuery } from "@/app/testing/renderWithQuery";

import { getLocalDateString } from "@/entities/session";
import { sessionApi } from "@/entities/session/api/session.api";

import { AdventuresPage } from "..";

const baseSession = {
  masterId: "master-1",
  format: "oneShot" as const,
  description: "",
  maxPlayers: 4,
  plannedSessions: null,
  players: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe("AdventuresPage", () => {
  it("switches public sessions between status tabs", async () => {
    const today = getLocalDateString();

    jest.spyOn(sessionApi, "listPublic").mockResolvedValue({
      sessions: [
        {
          ...baseSession,
          id: "session-1",
          title: "Будущее приключение",
          startDate: "2099-01-01",
          endDate: null,
        },
        {
          ...baseSession,
          id: "session-2",
          title: "Текущая игра",
          startDate: today,
          endDate: today,
        },
        {
          ...baseSession,
          id: "session-3",
          title: "Прошедшая игра",
          startDate: "2000-01-01",
          endDate: "2000-01-02",
        },
      ],
    });

    renderWithQuery(
      <MemoryRouter initialEntries={["/adventures"]}>
        <AdventuresPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole("heading", { level: 3, name: "Текущая игра" }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Ещё не начались" }));

    expect(
      screen.getByRole("heading", { level: 3, name: "Будущее приключение" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { level: 3, name: "Текущая игра" }),
    ).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: "Закончены" }));

    expect(
      screen.getByRole("heading", { level: 3, name: "Прошедшая игра" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { level: 3, name: "Будущее приключение" }),
    ).toBeNull();
  });

  it("shows edit only for sessions created by the current user", async () => {
    const today = getLocalDateString();

    jest.spyOn(sessionApi, "listPublic").mockResolvedValue({
      sessions: [
        {
          ...baseSession,
          id: "session-1",
          masterId: "master-1",
          title: "Моя игра",
          startDate: today,
          endDate: today,
        },
        {
          ...baseSession,
          id: "session-2",
          masterId: "master-2",
          title: "Чужая игра",
          startDate: today,
          endDate: today,
        },
      ],
    });

    renderWithQuery(
      <MemoryRouter initialEntries={["/adventures"]}>
        <AdventuresPage />
      </MemoryRouter>,
      {
        user: {
          id: "master-1",
          login: "master",
          email: "master@example.com",
          createdAt: new Date().toISOString(),
        },
      },
    );

    const ownCard = (
      await screen.findByRole("heading", { level: 3, name: "Моя игра" })
    ).closest("li");
    const otherCard = screen
      .getByRole("heading", { level: 3, name: "Чужая игра" })
      .closest("li");

    expect(ownCard).not.toBeNull();
    expect(otherCard).not.toBeNull();
    expect(
      within(ownCard as HTMLElement).getByRole("button", {
        name: "Редактировать",
      }),
    ).toBeTruthy();
    expect(
      within(otherCard as HTMLElement).queryByRole("button", {
        name: "Редактировать",
      }),
    ).toBeNull();
    expect(
      within(ownCard as HTMLElement)
        .getByRole("link", {
          name: "Открыть страницу сессии",
        })
        .getAttribute("href"),
    ).toBe("/adventures/session-1");
    expect(
      within(otherCard as HTMLElement)
        .getByRole("link", {
          name: "Открыть страницу сессии",
        })
        .getAttribute("href"),
    ).toBe("/adventures/session-2");
    expect(within(ownCard as HTMLElement).queryByText("Описание")).toBeNull();
  });

  it("opens the recruiting tab from the status query param", async () => {
    const today = getLocalDateString();

    jest.spyOn(sessionApi, "listPublic").mockResolvedValue({
      sessions: [
        {
          ...baseSession,
          id: "session-1",
          title: "Текущая игра",
          startDate: today,
          endDate: today,
        },
        {
          ...baseSession,
          id: "session-2",
          title: "Будущее приключение",
          startDate: "2099-01-01",
          endDate: null,
        },
      ],
    });

    renderWithQuery(
      <MemoryRouter initialEntries={["/adventures?status=recruiting"]}>
        <AdventuresPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole("heading", {
        level: 3,
        name: "Будущее приключение",
      }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { level: 3, name: "Текущая игра" }),
    ).toBeNull();
    expect(
      screen
        .getByRole("tab", { name: "Ещё не начались" })
        .getAttribute("aria-selected"),
    ).toBe("true");
  });
});
