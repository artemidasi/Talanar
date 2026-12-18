import { ROUTES } from "@/shared/config";

import type { FooterGroup } from "./footerLinks.types";

// Заглушки: ссылки «#» замените на реальные адреса, когда страницы появятся.
export const FOOTER_GROUPS: FooterGroup[] = [
  {
    titleKey: "footer.groups.navigation",
    links: [
      { labelKey: "footer.links.home", to: ROUTES.about },
      {
        labelKey: "footer.links.masterSession",
        to: `${ROUTES.account}#master-session`,
        requiresAuth: true,
      },
      {
        labelKey: "footer.links.playerCharacter",
        to: `${ROUTES.account}#player-character`,
        requiresAuth: true,
      },
    ],
  },
  {
    titleKey: "footer.groups.project",
    links: [
      {
        labelKey: "footer.links.aboutMaster",
        to: `${ROUTES.about}#master`,
        requiresAuth: true,
      },
      { labelKey: "footer.links.sessions", to: `${ROUTES.about}#formats` },
      {
        labelKey: "footer.links.start",
        to: `${ROUTES.about}#start`,
        requiresAuth: true,
      },
    ],
  },
  {
    titleKey: "footer.groups.connection",
    links: [
      { labelKey: "footer.links.contacts", to: "#" },
      { labelKey: "footer.links.book", to: "#" },
    ],
  },
];
