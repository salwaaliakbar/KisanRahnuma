import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { FAQ, GOALS, MONTHS, SERVICES, SITE, STEPS, TEAM, TEXT, TIMELINE, type Milestone, type Service } from "../../content/site";
import type { Language } from "../../lib/i18n";
import { useSiteLanguage } from "../../lib/siteLanguage";
import {
  ArrowRightIcon,
  BadgeIcon,
  CheckIcon,
  CoinsIcon,
  DropletIcon,
  GlobeIcon,
  LeafIcon,
  PriceIcon,
  QuestionIcon,
  ShieldIcon,
  SunCloudIcon,
} from "../icons";
import WhatsAppButton from "./WhatsAppButton";

/* ---------- building blocks ---------- */

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  center = false,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-sm font-semibold uppercase tracking-wider text-wheat-700">{eyebrow}</p>
      <h2 className="font-display mt-2 text-3xl font-semibold text-brand-950 sm:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-lg leading-relaxed text-ink-2">{intro}</p>}
    </div>
  );
}

/** Top banner for the inner pages (About, Services, ...). */
export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="relative overflow-hidden bg-brand-900 text-white">
      <FieldLines />
      <Container className="relative py-16 sm:py-20">
        <p className="text-sm font-semibold uppercase tracking-wider text-wheat-300">{eyebrow}</p>
        <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold sm:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-brand-100">{intro}</p>
      </Container>
    </section>
  );
}

/** Decorative furrow lines, like a ploughed field, behind dark banners. */
export function FieldLines() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]" aria-hidden preserveAspectRatio="none" viewBox="0 0 800 400">
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M-50 ${430 - i * 34} Q 400 ${330 - i * 34} 850 ${400 - i * 30}`} fill="none" stroke="#f0cf7a" strokeWidth="2" />
      ))}
    </svg>
  );
}

function SectionLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-900">
      {children}
      <ArrowRightIcon width={18} height={18} className="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
    </Link>
  );
}

/* ---------- hero ---------- */

export function Hero() {
  const { tr, list } = useSiteLanguage();
  return (
    <section className="relative overflow-hidden bg-brand-950 text-white">
      <FieldLines />
      <Container className="relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
        <div>
          <p className="text-sm font-medium text-wheat-300">{tr(TEXT.heroEyebrow, { districts: list(SITE.districts) })}</p>
          <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-[3.6rem]">
            {tr(TEXT.heroTitle)} <span className="text-wheat-300">{tr(TEXT.heroTitleHighlight)}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-brand-100">{tr(TEXT.heroIntro)}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <WhatsAppButton size="lg" />
            <Link
              to="/services"
              className="group inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-semibold text-white transition hover:border-white/50 hover:bg-white/5"
            >
              {tr(TEXT.exploreServices)}
              <ArrowRightIcon width={18} height={18} className="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-brand-200">
            {TEXT.heroPerks.map((perk) => (
              <li key={perk.en} className="flex items-center gap-1.5">
                <CheckIcon width={16} height={16} className="text-wheat-300" />
                {tr(perk)}
              </li>
            ))}
          </ul>
        </div>
        <PhoneMockup />
      </Container>
    </section>
  );
}

/** Shows `template` with its `{name}` placeholder replaced by `bold` in bold. */
function withBold(template: string, name: string, bold: string) {
  const [before, after = ""] = template.split(`{${name}}`);
  return (
    <>
      {before}
      <b>{bold}</b>
      {after}
    </>
  );
}

function PhoneMockup() {
  const { tr, dir } = useSiteLanguage();
  return (
    <div className="mx-auto w-full max-w-[320px]" aria-label={tr(TEXT.mockLabel)} role="img">
      <div className="rounded-[2.5rem] border-[10px] border-brand-900 bg-brand-900 shadow-2xl shadow-black/50 ring-1 ring-white/10">
        <div className="overflow-hidden rounded-[1.8rem] bg-[#efe7dd]">
          <div className="flex items-center gap-2.5 bg-[#075e54] px-4 py-3 text-white">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500">
              <LeafIcon width={16} height={16} />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold">KisanRahnuma</p>
              <p className="text-[11px] text-white/75">{tr(TEXT.mockOnline)}</p>
            </div>
          </div>
          <div className="space-y-2 px-3 py-4 text-[13px] leading-snug text-ink">
            <Bubble me>{tr(TEXT.mockHi)}</Bubble>
            <Bubble>
              {withBold(tr(TEXT.mockWelcome), "brand", tr(TEXT.mockBrand))}
              <div className="mt-2 grid gap-1">
                {TEXT.mockOptions.map((o) => (
                  <span key={o.en} className="rounded-md border border-line bg-white py-1 text-center text-[12px] font-medium text-[#027eb5]">
                    {tr(o)}
                  </span>
                ))}
              </div>
            </Bubble>
            <Bubble me>
              <span dir={dir} className="block text-start">
                {tr(TEXT.mockQuestion)}
              </span>
            </Bubble>
            <Bubble>
              {withBold(tr(TEXT.mockAnswer), "bold", tr(TEXT.mockAnswerBold))}
              <p className="mt-1.5 text-[11px] text-ink-3">{tr(TEXT.mockHelpful)} 👍 👎</p>
            </Bubble>
          </div>
        </div>
      </div>
    </div>
  );
}

function Bubble({ me = false, children }: { me?: boolean; children: ReactNode }) {
  return (
    <div className={`flex ${me ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] rounded-lg px-2.5 py-1.5 shadow-sm ${me ? "bg-[#d9fdd3]" : "bg-white"}`}>{children}</div>
    </div>
  );
}

/* ---------- stats ---------- */

export function Stats() {
  const { tr } = useSiteLanguage();
  return (
    <section className="border-b border-line bg-white">
      <Container>
        <ul className="grid grid-cols-2 md:grid-cols-4 md:divide-x md:divide-line">
          {TEXT.stats.map((s, i) => (
            <li key={s.label.en} className={`flex items-baseline gap-3 py-6 md:py-8 ${i > 0 ? "md:ps-6" : ""}`}>
              <span className="font-display text-4xl font-semibold tabular-nums text-brand-700">{s.value}</span>
              <span className="text-sm leading-snug text-ink-2">{tr(s.label)}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ---------- about ---------- */

const PILLAR_ICONS = [GlobeIcon, SunCloudIcon, ShieldIcon];

export function AboutSection({ full = false }: { full?: boolean }) {
  const { tr, list } = useSiteLanguage();
  return (
    <section className="py-20">
      <Container className="grid gap-12 lg:grid-cols-2 lg:items-start">
        <div>
          <SectionHeading eyebrow={tr(TEXT.aboutEyebrow)} title={tr(TEXT.aboutTitle)} />
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-ink-2">
            <p>{tr(TEXT.aboutP1)}</p>
            <p>{tr(TEXT.aboutP2)}</p>
            {full && <p>{tr(TEXT.aboutP3, { districts: list(SITE.districts) })}</p>}
          </div>
          {!full && (
            <div className="mt-6">
              <SectionLink to="/about">{tr(TEXT.aboutMore)}</SectionLink>
            </div>
          )}
        </div>
        <ul className="divide-y divide-line border-y border-line lg:mt-14">
          {TEXT.pillars.map(({ title, text }, i) => {
            const Icon = PILLAR_ICONS[i];
            return (
            <li key={title.en} className="flex gap-4 py-6">
              <Icon width={26} height={26} className="mt-0.5 shrink-0 text-brand-600" />
              <div>
                <h3 className="text-lg font-semibold text-brand-950">{tr(title)}</h3>
                <p className="mt-1 leading-relaxed text-ink-2">{tr(text)}</p>
              </div>
            </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

export function MissionVision() {
  const { tr } = useSiteLanguage();
  const items = [
    { title: tr(TEXT.mission), text: tr(TEXT.missionText) },
    { title: tr(TEXT.vision), text: tr(TEXT.visionText) },
  ];
  return (
    <section className="bg-white py-20">
      <Container className="grid gap-10 md:grid-cols-2 md:gap-14">
        {items.map((i) => (
          <div key={i.title} className="border-s-4 border-wheat-500 ps-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-wheat-700">{i.title}</h2>
            <p className="font-display mt-3 text-2xl leading-snug text-brand-950 sm:text-[1.7rem]">{i.text}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}

/* ---------- services ---------- */

const SERVICE_ICON: Record<Service["key"], typeof LeafIcon> = {
  weather: SunCloudIcon,
  rates: PriceIcon,
  credit: CoinsIcon,
  certifications: BadgeIcon,
  ask: QuestionIcon,
};

const SERVICE_TINT: Record<Service["key"], string> = {
  weather: "bg-sky-soft text-sky-deep",
  rates: "bg-wheat-100 text-wheat-700",
  credit: "bg-brand-50 text-brand-700",
  certifications: "bg-[#eef3e2] text-[#55702a]",
  ask: "bg-[#f3ebe4] text-[#8a5a3c]",
};

export function ServicesSection({ detailed = false }: { detailed?: boolean }) {
  const { tr } = useSiteLanguage();
  return (
    <section className={detailed ? "py-20" : "bg-white py-20"}>
      <Container>
        {!detailed && (
          <SectionHeading eyebrow={tr(TEXT.navServices)} title={tr(TEXT.servicesTitle)} intro={tr(TEXT.servicesIntro)} />
        )}
        <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${detailed ? "" : "mt-12"}`}>
          {SERVICES.map((s) => {
            const Icon = SERVICE_ICON[s.key];
            return (
              <article key={s.key} className="flex flex-col rounded-2xl border border-line bg-soil/60 p-6">
                <span className={`grid h-12 w-12 place-items-center rounded-xl ${SERVICE_TINT[s.key]}`}>
                  <Icon width={24} height={24} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-brand-950">{tr(s.title)}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{tr(s.summary)}</p>
                {detailed && (
                  <ul className="mt-4 space-y-2 text-sm text-ink-2">
                    {s.points.map((p) => (
                      <li key={p.en} className="flex gap-2">
                        <CheckIcon width={18} height={18} className="shrink-0 text-brand-600" />
                        {tr(p)}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
          <article className="flex flex-col justify-between rounded-2xl bg-brand-800 p-6 text-white">
            <div>
              <h3 className="font-display text-2xl font-semibold">{tr(TEXT.tryNow)}</h3>
              <p className="mt-2 text-brand-100">{tr(TEXT.tryNowText)}</p>
            </div>
            <WhatsAppButton className="mt-6 self-start" />
          </article>
        </div>
        {!detailed && (
          <div className="mt-8">
            <SectionLink to="/services">{tr(TEXT.seeServiceDetails)}</SectionLink>
          </div>
        )}
      </Container>
    </section>
  );
}

export function HowItWorks() {
  const { tr } = useSiteLanguage();
  return (
    <section className="py-20">
      <Container>
        <SectionHeading eyebrow={tr(TEXT.howEyebrow)} title={tr(TEXT.howTitle)} />
        {/* A path of numbered steps: vertical on phones, one row on large screens. */}
        <ol className="relative mt-12 grid gap-8 lg:grid-cols-4 lg:gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title.en} className="relative flex gap-5 lg:block">
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className="absolute start-5 top-12 -bottom-8 w-px bg-wheat-300 lg:start-14 lg:-end-2 lg:top-5 lg:bottom-auto lg:h-px lg:w-auto"
                />
              )}
              <span className="font-display relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-wheat-300 text-lg font-semibold text-brand-950">
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold text-brand-950 lg:mt-5">{tr(s.title)}</h3>
                <p className="mt-1.5 leading-relaxed text-ink-2 lg:pe-4">{tr(s.text)}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/* ---------- climate & sustainability ---------- */

const CLIMATE_ICONS = [DropletIcon, SunCloudIcon, LeafIcon];

export function ClimateGoals() {
  const { tr } = useSiteLanguage();
  return (
    <section className="relative overflow-hidden bg-sky-soft py-20">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div>
            <SectionHeading eyebrow={tr(TEXT.climateEyebrow)} title={tr(TEXT.climateTitle)} intro={tr(TEXT.climateIntro)} />
            <ul className="mt-6 space-y-3 text-ink-2">
              {TEXT.climatePoints.map((point, i) => {
                const Icon = CLIMATE_ICONS[i];
                return (
                  <li key={point.en} className="flex items-center gap-3">
                    <Icon width={20} height={20} className="shrink-0 text-sky-deep" />
                    {tr(point)}
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink-2">{tr(TEXT.sdgIntro)}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {GOALS.map((g) => (
                <div key={g.sdg} className="flex gap-3 rounded-2xl bg-white p-4 shadow-sm">
                  <span
                    className="font-display grid h-12 w-12 shrink-0 place-items-center rounded-lg text-lg font-bold text-white"
                    style={{ background: g.color }}
                    aria-label={`SDG ${g.sdg}`}
                  >
                    {g.sdg}
                  </span>
                  <div>
                    <h3 className="font-semibold text-brand-950">{tr(g.title)}</h3>
                    <p className="mt-0.5 text-sm text-ink-2">{tr(g.text)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- timeline ---------- */

type Status = "done" | "now" | "next";

function statusOf(m: Milestone, today = new Date()): Status {
  const [sy, sm] = m.start.split("-").map(Number);
  const [ey, em] = m.end.split("-").map(Number);
  const start = new Date(sy, sm - 1, 1);
  const afterEnd = new Date(ey, em, 1); // first day of the month after `end`
  if (today >= afterEnd) return "done";
  if (today >= start) return "now";
  return "next";
}

function monthLabel(ym: string, lang: Language) {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[lang][m - 1]} ${y}`;
}

const STATUS_UI: Record<Status, { label: typeof TEXT.statusDone; dot: string; chip: string }> = {
  done: { label: TEXT.statusDone, dot: "bg-brand-600 text-white", chip: "bg-brand-50 text-brand-700" },
  now: { label: TEXT.statusNow, dot: "bg-wheat-500 text-brand-950 ring-4 ring-wheat-300/50", chip: "bg-wheat-100 text-wheat-700" },
  next: { label: TEXT.statusNext, dot: "bg-white text-ink-3 border-2 border-line", chip: "bg-canvas text-ink-3" },
};

export function TimelineSection({ compact = false }: { compact?: boolean }) {
  const { tr, lang } = useSiteLanguage();
  return (
    <section className={compact ? "bg-white py-20" : "py-20"}>
      <Container>
        {compact && (
          <SectionHeading eyebrow={tr(TEXT.timelineEyebrow)} title={tr(TEXT.timelineTitle)} intro={tr(TEXT.timelineIntroShort)} />
        )}
        <ol className={`relative ${compact ? "mt-12" : ""} space-y-6 before:absolute before:bottom-4 before:start-[19px] before:top-4 before:w-0.5 before:bg-line`}>
          {TIMELINE.map((m, i) => {
            const st = statusOf(m);
            const ui = STATUS_UI[st];
            const when = m.start === m.end ? monthLabel(m.start, lang) : `${monthLabel(m.start, lang)} – ${monthLabel(m.end, lang)}`;
            return (
              <li key={m.title.en} className="relative flex gap-5">
                <span className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold ${ui.dot}`}>
                  {st === "done" ? <CheckIcon width={18} height={18} /> : i + 1}
                </span>
                <div className="flex-1 rounded-2xl border border-line bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-sm font-semibold text-wheat-700">{when}</p>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ui.chip}`}>{tr(ui.label)}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-semibold text-brand-950">{tr(m.title)}</h3>
                  <p className="mt-1.5 text-ink-2">{tr(m.text)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}

/* ---------- team ---------- */

const HONORIFICS = new Set(["dr", "prof", "mr", "mrs", "ms", "engr"]);

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w) && !HONORIFICS.has(w.replace(/\.$/, "").toLowerCase()))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

const AVATAR_TINTS = ["bg-brand-100 text-brand-800", "bg-wheat-100 text-wheat-700", "bg-sky-soft text-sky-deep"];

export function TeamSection({ limit }: { limit?: number }) {
  const { tr } = useSiteLanguage();
  const members = limit ? TEAM.slice(0, limit) : TEAM;
  return (
    <section className="py-20">
      <Container>
        {limit && (
          <SectionHeading eyebrow={tr(TEXT.teamEyebrow)} title={tr(TEXT.teamTitle)} intro={tr(TEXT.teamIntroShort)} />
        )}
        <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${limit ? "mt-12" : ""}`}>
          {members.map((m, i) => (
            <article key={m.name} className="rounded-2xl border border-line bg-white p-6">
              <span className={`font-display grid h-16 w-16 place-items-center rounded-2xl text-xl font-semibold ${AVATAR_TINTS[i % AVATAR_TINTS.length]}`}>
                {initials(m.name)}
              </span>
              <h3 lang="en" className="mt-4 text-lg font-semibold text-brand-950">
                {m.name}
              </h3>
              <p className="text-sm font-medium text-wheat-700">{tr(m.role)}</p>
              <p className="mt-2 text-ink-2">{tr(m.bio)}</p>
            </article>
          ))}
        </div>
        {limit && TEAM.length > limit && (
          <div className="mt-8">
            <SectionLink to="/team">{tr(TEXT.meetTeam)}</SectionLink>
          </div>
        )}
      </Container>
    </section>
  );
}

/* ---------- FAQ & call to action ---------- */

export function FaqSection() {
  const { tr } = useSiteLanguage();
  return (
    <section className="bg-white py-20">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.5fr]">
        <SectionHeading eyebrow={tr(TEXT.faqEyebrow)} title={tr(TEXT.faqTitle)} intro={tr(TEXT.faqIntro)} />
        <div className="divide-y divide-line rounded-2xl border border-line">
          {FAQ.map((f) => (
            <details key={f.q.en} className="group px-5 py-4">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-brand-950">
                {tr(f.q)}
                <span className="faq-chevron grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-lg leading-none text-brand-700 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-ink-2">{tr(f.a)}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function CtaBand() {
  const { tr } = useSiteLanguage();
  return (
    <section className="py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-brand-900 px-6 py-14 text-center text-white sm:px-12">
          <FieldLines />
          <div className="relative">
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">{tr(TEXT.ctaTitle)}</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-brand-100">{tr(TEXT.ctaText)}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <WhatsAppButton size="lg" />
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-semibold transition hover:border-white/50 hover:bg-white/5"
              >
                {tr(TEXT.tryWebDemo)}
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
