import { useEffect } from "react";
import { useLocation } from "react-router";

export function useScrollToHash(): void {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      return;
    }

    const id = decodeURIComponent(hash.slice(1));
    const element = document.getElementById(id);
    element?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [hash]);
}
