import type * as React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { AppLayout } from "@/app/layouts/appLayout";

import { AboutPage } from "@/pages/about";
import { AccountPage } from "@/pages/account";
import { AdventuresPage } from "@/pages/adventures";
import { MainPage } from "@/pages/main";
import { SessionPage } from "@/pages/session";

import { ROUTES } from "@/shared/config";

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path={ROUTES.main} element={<MainPage />} />

          <Route path={ROUTES.about} element={<AboutPage />} />

          <Route path={ROUTES.adventures} element={<AdventuresPage />} />

          <Route path={ROUTES.sessionDetail} element={<SessionPage />} />

          <Route path={ROUTES.account} element={<AccountPage />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.main} replace />} />
      </Routes>
    </BrowserRouter>
  );
};
