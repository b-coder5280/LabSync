"use client";
import { useState } from "react";
import { siteConfig as s } from "@/lib/site-config";
import { track } from "@/lib/analytics-client";

export function ContactCTA({ className = "cta" }: { className?: string }) {
  return <a className={className} href="#contact" onClick={() => track('pilot_inquiry_click')}>
    파일럿 문의 <span aria-hidden="true">↓</span>
  </a>;
}

export function ContactEmail() {
  const [notice, setNotice] = useState("");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(s.contactEmail);
      setNotice("이메일 주소를 복사했습니다.");
    } catch {
      setNotice("주소를 선택해 직접 복사해 주세요.");
    }
  }

  return <div className="contact-email">
    <p><strong>이동빈 · LabSync</strong><br /><a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p>
    <button className="secondary-button" type="button" onClick={copyAddress}>이메일 주소 복사</button>
    <p className="copy-status" aria-live="polite" aria-atomic="true">{notice}</p>
  </div>;
}
