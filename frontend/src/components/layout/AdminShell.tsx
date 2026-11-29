import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { clearAdminToken, getAdminToken } from "../../lib/adminAuth";
import { ChartIcon, CloseIcon, CoinsIcon, GlobeIcon, LeafIcon, LogOutIcon, MenuIcon, UsersIcon } from "../icons";
import { FieldLines } from "../site/sections";
import { Logo } from "../site/SiteLayout";

const NAV = [
  { to: "/admin", label: "Overview", icon: ChartIcon },
  { to: "/admin/farmers", label: "Farmers", icon: UsersIcon },
  { to: "/admin/crop-prices", label: "Crop prices", icon: CoinsIcon },
  { to: "/admin/content", label: "Content", icon: LeafIcon },
];

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
    isActive ? "bg-white/10 text-white ring-1 ring-inset ring-white/10" : "text-brand-200 hover:bg-white/5 hover:text-white"
  }`;

/** Gates every /admin/* page except /admin/login behind a logged-in admin token. */
export default function AdminShell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  if (!getAdminToken()) return <Navigate to="/admin/login" replace />;

  function logout() {
    clearAdminToken();
    navigate("/admin/login", { replace: true });
  }

  const navLinks = (
    <ul className="space-y-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <li key={to}>
          <NavLink to={to} end={to === "/admin"} className={linkCls}>
            {({ isActive }) => (
              <>
                <Icon width={18} height={18} className={isActive ? "text-wheat-300" : ""} />
                {label}
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );

  const footerLinks = (
    <div className="space-y-1 border-t border-white/10 pt-4">
      <Link to="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-200 hover:bg-white/5 hover:text-white">
        <GlobeIcon width={18} height={18} /> View website
      </Link>
      <button
        type="button"
        onClick={logout}
        className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-200 hover:bg-white/5 hover:text-white"
      >
        <LogOutIcon width={18} height={18} /> Log out
      </button>
    </div>
  );

  return (
    <div className="min-h-dvh bg-soil lg:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col overflow-hidden bg-brand-950 lg:flex">
        <FieldLines />
        <div className="relative flex h-full flex-col px-4 py-6">
          <div className="px-2">
            <Logo light to="/admin" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-wheat-300">Operator console</p>
          </div>
          <nav className="mt-8 flex-1" aria-label="Admin">
            {navLinks}
          </nav>
          {footerLinks}
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 bg-brand-950 lg:hidden">
        <div className="flex h-16 items-center gap-3 px-4">
          <Logo light to="/admin" />
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-wheat-300">
            Admin
          </span>
          <button
            type="button"
            className="ml-auto grid h-10 w-10 place-items-center rounded-lg text-brand-100 hover:bg-white/10"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
        {open && (
          <nav className="space-y-4 border-t border-white/10 px-4 pb-4 pt-3" aria-label="Admin mobile">
            {navLinks}
            {footerLinks}
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
