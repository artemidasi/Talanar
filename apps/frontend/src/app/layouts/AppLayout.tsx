import { Outlet } from 'react-router';

import { SiteFooter } from '@/widgets/site-footer';
import { SiteHeader } from '@/widgets/site-header';

export function AppLayout() {
  return (
    <div className="app">
      <SiteHeader />
      <div className="app__content">
        <Outlet />
      </div>
      <SiteFooter />
    </div>
  );
}
