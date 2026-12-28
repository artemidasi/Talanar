import * as React from "react";
import { useLocation } from "react-router";

export const useScrollToHash = (): void => {
  const { hash } = useLocation();

  React.useEffect(() => {
    if (!hash) {
      return;
    }

    const id = decodeURIComponent(hash.slice(1));
    const element = document.getElementById(id);
    element?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [hash]);
};
