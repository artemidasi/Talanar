import { ROUTES } from "@/shared/config";

import type { NavItem } from "./nav.types";

export const MAIN_NAV: NavItem[] = [
  {
    to: ROUTES.about,
    labelKey: "nav.about",
    end: true,
    feature: "individualContent",
  },
  {
    to: ROUTES.account,
    labelKey: "nav.account",
    feature: "individualContent",
    requiresAuth: true,
  },
];
