"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export function HeaderNavigation({ children }: { children: ReactNode }) {
  const home = usePathname() === "/" ? "" : "/";
  const [open, setOpen] = useState(false);
  return <>
    <nav id="main-navigation" className={open ? "navigation is-open" : "navigation"} aria-label="주요 메뉴" onClick={() => setOpen(false)}>
      <a href={home + "#how-it-works"}>운영 방식</a>
      <a href={home + "#faq"}>자주 묻는 질문</a>
      <a href={home + "#pilot"}>파일럿 안내</a>
    </nav>
    {children}
    <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="main-navigation"
      aria-label={open ? "메뉴 닫기" : "메뉴 열기"} onClick={() => setOpen(!open)}
      onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>{open ? "✕" : "☰"}</button>
  </>;
}
