import { NavLink } from 'react-router';

import { MAIN_NAV } from '../model/nav';

export function SiteNav() {
  return (
    <nav className="nav" aria-label="Основная навигация">
      {MAIN_NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) => (isActive ? 'nav__link nav__link--active' : 'nav__link')}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
