import { Link } from 'react-router';

import type { FooterGroup } from '../model/footerLinks';

type FooterColumnProps = {
  group: FooterGroup;
};

export function FooterColumn({ group }: FooterColumnProps) {
  return (
    <nav className="site-footer__group" aria-label={group.title}>
      <h2 className="site-footer__heading">{group.title}</h2>
      <ul className="site-footer__list">
        {group.links.map((link) =>
          link.to.startsWith('/') ? (
            <li key={link.label}>
              <Link to={link.to} className="site-footer__link">
                {link.label}
              </Link>
            </li>
          ) : (
            <li key={link.label}>
              <a href={link.to} className="site-footer__link">
                {link.label}
              </a>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
