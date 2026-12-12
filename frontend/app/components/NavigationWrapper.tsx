"use client";

import { usePathname } from "next/navigation";
import Navbar from "./NavBar";
import Header from "./Header";

export default function NavigationWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Define the routes where you want to completely hide the navigation layout
  const isAuthPage = pathname === "/login";

  // Alternative if you want to catch register/forgot password too:
  // const isAuthPage = ['/login', '/register'].includes(pathname);

  if (isAuthPage) {
    return <main className="container py-3 grow">{children}</main>;
  }

  return (
    <>
      <Header />
      <div className="pt-5">
        {" "}
        {/* pushes navbar + content down */}
        <Navbar />
        <main className="container py-3 grow">{children}</main>
      </div>
    </>
  );
}
