import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { adminLogin } from "../../api/adminClient";
import { errorMessage } from "../../api/client";
import { btnPrimary, ErrorNotice, inputCls } from "../../components/admin/ui";
import { ArrowRightIcon, ShieldIcon } from "../../components/icons";
import { FieldLines } from "../../components/site/sections";
import { Logo } from "../../components/site/SiteLayout";
import { getAdminToken, setAdminToken } from "../../lib/adminAuth";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (getAdminToken()) return <Navigate to="/admin" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { token } = await adminLogin(password);
      setAdminToken(token);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-dvh bg-soil lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel, same treatment as the website hero */}
      <section className="relative hidden overflow-hidden bg-gradient-to-b from-brand-950 via-brand-900 to-brand-800 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <FieldLines />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-wheat-500/20 blur-3xl" aria-hidden />
        <div className="relative">
          <Logo light />
        </div>
        <div className="relative max-w-md">
          <p className="text-sm font-semibold uppercase tracking-wider text-wheat-300">Operator console</p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-tight">
            Keep farmers' answers <span className="text-wheat-300">fresh and accurate.</span>
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-brand-100">
            Update daily crop prices, edit chatbot content and see how farmers are using KisanRahnuma.
          </p>
        </div>
        <p className="relative flex items-center gap-2 text-sm text-brand-200">
          <ShieldIcon width={16} height={16} className="text-wheat-300" />
          Farmers are shown only by anonymous IDs. No phone numbers are stored.
        </p>
      </section>

      <section className="flex flex-col items-center justify-center px-4 py-12">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm rounded-3xl border border-line bg-white p-7 shadow-xl shadow-brand-950/5"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-wheat-700">Admin</p>
          <h2 className="font-display mt-1.5 text-2xl font-semibold text-brand-950">Sign in</h2>
          <p className="mt-1.5 text-sm text-ink-2">Enter the shared operator password.</p>

          <label className="mt-6 block text-sm font-medium text-ink-2">
            Password
            <input
              type="password"
              autoFocus
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`mt-1.5 w-full ${inputCls}`}
            />
          </label>

          {error && (
            <div className="mt-4">
              <ErrorNotice>{error}</ErrorNotice>
            </div>
          )}

          <button type="submit" disabled={loading || !password} className={`mt-6 w-full ${btnPrimary}`}>
            {loading ? "Signing in…" : "Sign in"}
            {!loading && <ArrowRightIcon width={18} height={18} />}
          </button>
        </form>
        <Link to="/" className="mt-6 text-sm font-medium text-ink-2 hover:text-brand-700">
          ← Back to website
        </Link>
      </section>
    </div>
  );
}
