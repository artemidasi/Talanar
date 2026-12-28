import * as React from "react";

import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "@/shared/query";

export const AppQueryProvider: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
