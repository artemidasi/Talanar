import { Link } from 'react-router';

import { ROUTES } from '@/shared/config';

import { SiteNav } from './SiteNav';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to={ROUTES.home} className="brand">
          Таланар
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
