"use client";

import { useEffect, useState } from "react";

/** True on portrait phones and tablets, and short landscape phones: the panel starts minimised, where the information panel becomes a bottom sheet. */
export function usePortraitPhone() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 1023px) and (orientation: portrait), (orientation: landscape) and (max-height: 500px)");
    const on = () => setV(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return v;
}
