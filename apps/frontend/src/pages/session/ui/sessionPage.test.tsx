import { MemoryRouter, Route, Routes } from "react-router";

import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, screen, waitFor } from "@testing-library/react";

import { renderWithQuery } from "@/app/testing/renderWithQuery";

import type { AuthUser } from "@/entities/auth";
import type { Session } from "@/entities/session";
import { sessionApi } from "@/entities/session/api/session.api";

import { SessionPage } from "..";

const owner: AuthUser = {
  id: "master-1",
  login: "master",
  email: "master@example.com",
  createdAt: new Date().toISOString(),
};

const session: Session = {
  id: "session-1",
  masterId: owner.id,
  format: "campaign",
  title: "Тени старого города",
  description: "Полное описание приключения",
  maxPlayers: 4,
  plannedSessions: 6,
  startDate: "2027-02-01",
  endDate: "2027-04-01",
  players: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe("SessionPage", () => {
  it("shows the full session and lets the master add a player", async () => {
    jest.spyOn(sessionApi, "publicDetail").mockResolvedValue({ session });
    const addPlayerSpy = jest.spyOn(sessionApi, "addPlayer").mockResolvedValue({
      session: {
        ...session,
        players: [
          {
            userId: "player-1",
            login: "player",
            joinedAt: new Date().toISOString(),
          },
        ],
      },
    });

    renderWithQuery(
      <MemoryRouter initialEntries={["/adventures/session-1"]}>
        <Routes>
          <Route path="/adventures/:sessionId" element={<SessionPage />} />
        </Routes>
      </MemoryRouter>,
      { user: owner },
    );

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Тени старого города",
      }),
    ).toBeTruthy();
    expect(screen.getByText("Полное описание приключения")).toBeTruthy();
    expect(screen.getByText("0 из 4")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Логин игрока"), {
      target: { value: "player" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Добавить" }));

    await waitFor(() => {
      expect(addPlayerSpy).toHaveBeenCalledWith("session-1", {
        login: "player",
      });
    });
    expect(await screen.findByText("player")).toBeTruthy();
    expect(screen.getByText("Игрок добавлен к сессии.")).toBeTruthy();
    expect(screen.getByText("1 из 4")).toBeTruthy();
  });
});
