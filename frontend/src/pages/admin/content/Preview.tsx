import { useLayoutEffect, useRef, type ReactNode } from "react";

import { ArrowRightIcon, LeafIcon, MicIcon } from "../../../components/icons";
import { RichText } from "../../../lib/format";
import { LANG_META, type Lang, type LText, type Section } from "./model";

/* Mirrors backend/app/services/presenters.py (info_answer, _section_blocks) so the preview shows
   the text a farmer will actually receive. Display only. */

const pick = (text: LText | undefined, lang: Lang) => text?.[lang]?.trim() || "…";

export function sectionBlocks(sections: Section[], lang: Lang): string[] {
  return sections.map(
    (s) => `*${pick(s.heading, lang)}*\n${s.items.map((item, i) => `${i + 1}. ${pick(item, lang)}`).join("\n")}`,
  );
}

export function topicAnswerText(t: { title: LText; summary: LText; sections: Section[] }, lang: Lang): string {
  return [`*${pick(t.title, lang)}*\n${pick(t.summary, lang)}`, ...sectionBlocks(t.sections, lang)].join("\n\n");
}

const NOW = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/** A phone-sized WhatsApp chat: contact header, wallpaper, messages and the message bar. */
export function PhonePreview({ lang, children }: { lang: Lang; children: ReactNode }) {
  const rtl = LANG_META[lang].rtl;
  const chat = useRef<HTMLDivElement>(null);
  // Open scrolled to the farmer's own message, so the answer below it is in view.
  useLayoutEffect(() => {
    const box = chat.current;
    const focus = box?.querySelector<HTMLElement>("[data-focus]");
    if (box) box.scrollTop = focus ? focus.offsetTop - box.offsetTop - 10 : 0;
  }, [lang]);
  return (
    <div className="mx-auto w-full max-w-[320px] rounded-[2.2rem] bg-brand-950 p-2 shadow-2xl shadow-brand-950/30 ring-1 ring-black/10">
      <div className="relative overflow-hidden rounded-[1.9rem] bg-[#efe7dd]">
        {/* notch */}
        <div className="absolute left-1/2 top-1.5 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-brand-950" aria-hidden />

        {/* contact header */}
        <div className="flex items-center gap-2.5 bg-[#075e54] px-3 pb-2.5 pt-7 text-white">
          <ArrowRightIcon width={18} height={18} className="rotate-180 opacity-90" aria-hidden />
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500 ring-2 ring-white/20">
            <LeafIcon width={18} height={18} />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[15px] font-semibold">KisanRahnuma</p>
            <p className="text-[11px] text-white/75">online</p>
          </div>
        </div>

        {/* chat (a soft fade hides messages scrolling under the header) */}
        <div className="pointer-events-none absolute inset-x-0 top-[74px] z-10 h-5 bg-gradient-to-b from-[#efe7dd] to-transparent" aria-hidden />
        <div
          ref={chat}
          lang={lang}
          dir={rtl ? "rtl" : "ltr"}
          className="no-scrollbar h-[clamp(260px,calc(100dvh-330px),460px)] space-y-2 overflow-y-auto overscroll-contain px-3 py-4 text-[13px] leading-relaxed text-ink"
          style={{
            backgroundImage:
              "radial-gradient(rgba(11,37,20,0.06) 1px, transparent 1px), radial-gradient(rgba(11,37,20,0.04) 1px, transparent 1px)",
            backgroundSize: "18px 18px, 18px 18px",
            backgroundPosition: "0 0, 9px 9px",
          }}
        >
          <div className="flex justify-center">
            <span className="rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-3 shadow-sm">Today</span>
          </div>
          {children}
        </div>

        {/* message bar */}
        <div className="flex items-center gap-2 bg-[#efe7dd] px-2.5 pb-3 pt-1.5">
          <div className="flex-1 rounded-full bg-white px-4 py-2 text-[13px] text-ink-3 shadow-sm">Message</div>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#00a884] text-white shadow-sm">
            <MicIcon width={17} height={17} />
          </span>
        </div>
      </div>
    </div>
  );
}

/** One chat bubble with a tail and a timestamp (blue ticks on the farmer's own messages). */
export function Bubble({ me = false, children }: { me?: boolean; children: ReactNode }) {
  return (
    <div className={`flex ${me ? "justify-end" : "justify-start"}`} data-focus={me ? "" : undefined}>
      <div
        className={`relative max-w-[85%] whitespace-pre-wrap rounded-lg px-2.5 pb-1 pt-1.5 shadow-[0_1px_0.5px_rgba(11,37,20,0.13)] ${
          me ? "rounded-tr-none bg-[#d9fdd3]" : "rounded-tl-none bg-white"
        }`}
      >
        <span
          aria-hidden
          className={`absolute top-0 h-2.5 w-2.5 ${me ? "-right-2 bg-[#d9fdd3]" : "-left-2 bg-white"}`}
          style={{ clipPath: me ? "polygon(0 0, 100% 0, 0 100%)" : "polygon(0 0, 100% 0, 100% 100%)" }}
        />
        {children}
        <span className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-ink-3">
          {NOW}
          {me && <span className="text-[#53bdeb]">✓✓</span>}
        </span>
      </div>
    </div>
  );
}

export function BotText({ text }: { text: string }) {
  return <RichText text={text} />;
}

/** A WhatsApp list message: the options the farmer can tap, plus Home. */
export function MenuRows({ title, labels, highlight }: { title?: string; labels: string[]; highlight?: number }) {
  return (
    <>
    {title && <p className="font-semibold">{title}</p>}
    <div className="-mx-2.5 mt-1.5 border-t border-line/80">
      {labels.map((label, i) => (
        <div
          key={i}
          className={`border-b border-line/60 px-3 py-1.5 text-center text-[12.5px] font-medium last:border-0 ${
            i === highlight ? "bg-[#e7f6ee] text-[#008069]" : "text-[#027eb5]"
          }`}
        >
          {label || "…"}
        </div>
      ))}
    </div>
    </>
  );
}

export function AutoNote({ children }: { children: ReactNode }) {
  return <p className="mt-2 border-t border-dashed border-line pt-1.5 text-[11px] italic text-ink-3">{children}</p>;
}
