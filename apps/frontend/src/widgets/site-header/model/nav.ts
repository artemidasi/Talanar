import { ROUTES } from '@/shared/config';

export type NavItem = {
  to: string;
  label: string;
  end?: boolean;
};

export const MAIN_NAV: NavItem[] = [
  { to: ROUTES.home, label: 'О проекте', end: true },
  { to: ROUTES.worldMap, label: 'Карта мира' },
];
