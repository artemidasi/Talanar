export type FooterLink = {
  labelKey: string;
  to: string;
  requiresAuth?: boolean;
};

export type FooterGroup = {
  titleKey: string;
  links: FooterLink[];
};
