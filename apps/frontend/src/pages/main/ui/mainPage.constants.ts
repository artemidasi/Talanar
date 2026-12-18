import { ROUTES } from "@/shared/config";

export const NEWS_TOPICS = ["world", "games", "sessions"] as const;

export const MAIN_LINKS = [
  {
    to: ROUTES.about,
    labelKey: "main.links.about",
    textKey: "main.links.aboutText",
    feature: "individualContent",
  },
  {
    to: `${ROUTES.account}#master-session`,
    labelKey: "main.links.master",
    textKey: "main.links.masterText",
    feature: "masterSession",
    requiresAuth: true,
  },
  {
    to: `${ROUTES.account}#player-character`,
    labelKey: "main.links.player",
    textKey: "main.links.playerText",
    feature: "playerCharacter",
    requiresAuth: true,
  },
  {
    to: ROUTES.account,
    labelKey: "main.links.auth",
    textKey: "main.links.authText",
    guestOnly: true,
  },
] as const;
