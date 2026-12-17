import { Link, Outlet } from "react-router-dom";

import { TEXT } from "../../content/site";
import { useSiteLanguage } from "../../lib/siteLanguage";
import { Logo } from "../site/SiteLayout";

export default function AppShell() {
  const { lang, dir, tr } = useSiteLanguage();
  return (
    <div className="min-h-dvh bg-soil">
      {/* The header follows the website's language. The chat below follows the farmer's language (set in the chat),
          and the staff test panel stays in English. */}
      <header lang={lang} dir={dir} className="sticky top-0 z-10 border-b border-line bg-soil/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Logo label={tr(TEXT.logoHome)} />
          <span className="hidden h-5 w-px bg-line sm:block" aria-hidden />
          <h1 className="hidden text-sm font-medium text-ink-2 sm:block">{tr(TEXT.webChatDemo)}</h1>
          <span className="ms-auto hidden rounded-full bg-wheat-100 px-2.5 py-1 text-xs font-medium text-wheat-700 lg:inline">
            {tr(TEXT.demoBadge)}
          </span>
          <Link
            to="/"
            className="ms-auto whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-ink-2 transition-colors hover:bg-brand-50 hover:text-brand-700 lg:ms-0"
          >
            {tr(TEXT.backToWebsite)}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-5">
        <Outlet />
      </main>
    </div>
  );
}
