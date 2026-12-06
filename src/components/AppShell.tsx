"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <div className={`shell${open ? " menu-open" : ""}`}>
      <div id="sidebar" className="side-wrap">
        <Sidebar onNavigate={() => setOpen(false)} />
      </div>
      {open && <button className="scrim" aria-label="Fermer le menu" onClick={() => setOpen(false)} />}
      <div className="main-col">
        <Header onMenu={() => setOpen((o) => !o)} menuOpen={open} />
        {children}
      </div>
    </div>
  );
}
