import { ROUTES } from '@/shared/config';

export type FooterLink = {
  label: string;
  to: string;
};

export type FooterGroup = {
  title: string;
  links: FooterLink[];
};

// Заглушки: ссылки «#» замените на реальные адреса, когда страницы появятся.
export const FOOTER_GROUPS: FooterGroup[] = [
  {
    title: 'Навигация',
    links: [
      { label: 'О проекте', to: ROUTES.home },
      { label: 'Карта мира', to: ROUTES.worldMap },
    ],
  },
  {
    title: 'Проект',
    links: [
      { label: 'О мастере', to: '#' },
      { label: 'Сессии', to: '#' },
      { label: 'Мир Таланара', to: '#' },
    ],
  },
  {
    title: 'Связь',
    links: [
      { label: 'Контакты', to: '#' },
      { label: 'Записаться на игру', to: '#' },
    ],
  },
];
