import { useEffect } from "react";

import { MailIcon, PinIcon, WhatsAppIcon } from "../../components/icons";
import {
  AboutSection,
  ClimateGoals,
  Container,
  CtaBand,
  FaqSection,
  Hero,
  HowItWorks,
  MissionVision,
  PageHeader,
  ServicesSection,
  Stats,
  TeamSection,
  TimelineSection,
} from "../../components/site/sections";
import WhatsAppButton from "../../components/site/WhatsAppButton";
import { SITE, TEXT } from "../../content/site";
import { useSiteLanguage, type L } from "../../lib/siteLanguage";
import { WHATSAPP_ENABLED } from "../../lib/whatsapp";

/** Sets the browser tab title in the website's language; returns the translator for the page. */
function usePage(title?: L) {
  const page = useSiteLanguage();
  const { tr } = page;
  useEffect(() => {
    document.title = title ? `${tr(title)} · KisanRahnuma` : tr(TEXT.homeTitle);
  }, [title, tr]);
  return page;
}

export function HomePage() {
  usePage();
  return (
    <>
      <Hero />
      <Stats />
      <AboutSection />
      <ServicesSection />
      <HowItWorks />
      <ClimateGoals />
      <TimelineSection compact />
      <TeamSection limit={3} />
      <FaqSection />
      <CtaBand />
    </>
  );
}

export function AboutPage() {
  const { tr } = usePage(TEXT.navAbout);
  return (
    <>
      <PageHeader eyebrow={tr(TEXT.navAbout)} title={tr(TEXT.aboutPageTitle)} intro={tr(TEXT.aboutPageIntro)} />
      <AboutSection full />
      <MissionVision />
      <ClimateGoals />
      <CtaBand />
    </>
  );
}

export function ServicesPage() {
  const { tr } = usePage(TEXT.navServices);
  return (
    <>
      <PageHeader eyebrow={tr(TEXT.navServices)} title={tr(TEXT.servicesPageTitle)} intro={tr(TEXT.servicesPageIntro)} />
      <ServicesSection detailed />
      <HowItWorks />
      <CtaBand />
    </>
  );
}

export function TimelinePage() {
  const { tr } = usePage(TEXT.navTimeline);
  return (
    <>
      <PageHeader eyebrow={tr(TEXT.timelineEyebrow)} title={tr(TEXT.timelineTitle)} intro={tr(TEXT.timelinePageIntro)} />
      <TimelineSection />
      <CtaBand />
    </>
  );
}

export function TeamPage() {
  const { tr } = usePage(TEXT.navTeam);
  return (
    <>
      <PageHeader eyebrow={tr(TEXT.teamEyebrow)} title={tr(TEXT.teamTitle)} intro={tr(TEXT.teamPageIntro)} />
      <TeamSection />
      <CtaBand />
    </>
  );
}

export function ContactPage() {
  const { tr, list } = usePage(TEXT.navContact);
  const cards = [
    {
      icon: WhatsAppIcon,
      title: tr(TEXT.whatsApp),
      text: tr(WHATSAPP_ENABLED ? TEXT.contactWhatsAppText : TEXT.contactWhatsAppSoon),
      action: <WhatsAppButton className="mt-5" label={tr(WHATSAPP_ENABLED ? TEXT.chatOnWhatsApp : TEXT.openWebChat)} />,
    },
    {
      icon: MailIcon,
      title: tr(TEXT.email),
      text: tr(TEXT.contactEmailText),
      action: (
        <a href={`mailto:${SITE.email}`} dir="ltr" className="mt-5 inline-block font-semibold text-brand-700 hover:text-brand-900">
          {SITE.email}
        </a>
      ),
    },
    {
      icon: PinIcon,
      title: tr(TEXT.location),
      text: tr(TEXT.contactLocationText, { districts: list(SITE.districts) }),
      action: <p className="mt-5 font-semibold text-brand-950">{tr(SITE.location)}</p>,
    },
  ];
  return (
    <>
      <PageHeader eyebrow={tr(TEXT.navContact)} title={tr(TEXT.contactTitle)} intro={tr(TEXT.contactIntro)} />
      <section className="py-20">
        <Container className="grid gap-5 md:grid-cols-3">
          {cards.map(({ icon: Icon, title, text, action }) => (
            <article key={title} className="flex flex-col rounded-2xl border border-line bg-white p-6">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon width={24} height={24} />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-brand-950">{title}</h2>
              <p className="mt-1.5 flex-1 text-ink-2">{text}</p>
              <div>{action}</div>
            </article>
          ))}
        </Container>
      </section>
      <FaqSection />
    </>
  );
}
