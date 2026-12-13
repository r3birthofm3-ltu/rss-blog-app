"use client";

import { IBM_Plex_Mono } from "next/font/google";

const ipm = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export default function Header() {
  return (
    <header
      className={`theme-header text-center py-3 mb-0 border-bottom fixed-top theme-header ${ipm.className}`}>
      <h6 className="mb-0">
        <small>Be Informed, Not Entertained</small>
      </h6>
    </header>
  );
}
