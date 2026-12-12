"use client";

import { IBM_Plex_Mono } from "next/font/google";

const ipm = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export default function Footer() {
  return (
    <footer
      className={`fixed-bottom py-3 text-center border theme-footer ${ipm.className}`}
    >
      <small>© {new Date().getFullYear()} - 22468749 | Ahmed Saad</small>
    </footer>
  );
}
