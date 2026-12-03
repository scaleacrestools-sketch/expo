"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { captureUtm } from "@/lib/utm";
import { EnquiryDialog } from "./EnquiryDialog";

const Ctx = createContext<{ open: () => void }>({ open: () => undefined });

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  useEffect(() => captureUtm(), []);
  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <EnquiryDialog open={isOpen} onClose={() => setOpen(false)} />
    </Ctx.Provider>
  );
}

export const useEnquiry = () => useContext(Ctx);
