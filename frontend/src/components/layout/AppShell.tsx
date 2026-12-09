import { Link, Outlet } from "react-router-dom";

import { Logo } from "../site/SiteLayout";

export default function AppShell() {
  return (
    <div className="min-h-dvh bg-soil">
      <header className="sticky top-0 z-10 border-b border-line bg-soil/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Logo />
          <span className="hidden h-5 w-px bg-line sm:block" aria-hidden />
          <h1 className="hidden text-sm font-medium text-ink-2 sm:block">Web chat demo</h1>
          <span className="ml-auto hidden rounded-full bg-wheat-100 px-2.5 py-1 text-xs font-medium text-wheat-700 md:inline">
            Demo · some answers use sample data
          </span>
          <Link
            to="/"
            className="ml-auto rounded-full px-3 py-2 text-sm font-medium text-ink-2 transition-colors hover:bg-brand-50 hover:text-brand-700 md:ml-0"
          >
            ← Website
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-5">
        <Outlet />
      </main>
    </div>
  );
}
