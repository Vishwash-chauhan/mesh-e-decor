"use client";

import { useEffect } from "react";

export default function MaterialSymbolsFont({ href }: { href: string }) {
  useEffect(() => {
    const existing = document.querySelector<HTMLLinkElement>(
      `link[data-material-symbols="true"]`
    );
    if (existing) {
      existing.media = "all";
      return;
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.setAttribute("data-material-symbols", "true");
    document.head.appendChild(link);
  }, [href]);

  return null;
}
