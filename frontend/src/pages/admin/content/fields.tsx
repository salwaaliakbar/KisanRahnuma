import { useLayoutEffect, useRef, useState, type ReactNode, type TextareaHTMLAttributes } from "react";

import { CloseIcon, PlusIcon } from "../../../components/icons";
import { LANG_META, emptyText, type LText, type Lang, type Section } from "./model";

/* Compact form fields for the content editor panel. One language is edited at a time. */

const PLACEHOLDER: Record<Lang, string> = { en: "Type here…", ur: "یہاں لکھیں…", sd: "هتي لکو…" };

export const fieldCls =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition placeholder:text-ink-3/60 focus:border-brand-300 focus:ring-2 focus:ring-brand-100";

export function FieldLabel({ label, hint }: { label: string; hint?: ReactNode }) {
  return (
    <div className="mb-1 flex items-baseline justify-between gap-3">
      <span className="text-[13px] font-medium text-ink-2">{label}</span>
      {hint && <span className="text-xs text-ink-3">{hint}</span>}
    </div>
  );
}

export function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-700 hover:text-brand-900"
    >
      <PlusIcon width={14} height={14} /> {children}
    </button>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-8 w-7 shrink-0 place-items-center rounded-md text-ink-3/70 transition-colors hover:bg-negative/10 hover:text-negative"
    >
      <CloseIcon width={14} height={14} />
    </button>
  );
}

/** A text box for one language of a translated text. */
export function TextField({
  label,
  value,
  onChange,
  lang,
  multiline = false,
  rows = 3,
  max,
  className = "",
}: {
  label?: string;
  value: LText;
  onChange: (value: LText) => void;
  lang: Lang;
  multiline?: boolean;
  rows?: number;
  max?: number;
  className?: string;
}) {
  const text = value?.[lang] ?? "";
  const over = max !== undefined && text.length > max;
  const rtl = LANG_META[lang].rtl;
  const props = {
    value: text,
    dir: rtl ? "rtl" : "ltr",
    lang,
    "aria-label": label ?? "Text",
    placeholder: PLACEHOLDER[lang],
    className: `${fieldCls} ${over ? "border-negative/60" : !text.trim() ? "border-wheat-300" : ""} ${rtl ? "leading-loose" : ""} ${className}`,
  } as const;
  return (
    <div>
      {label && (
        <FieldLabel
          label={label}
          hint={max !== undefined && <span className={over ? "font-semibold text-negative" : ""}>{text.length}/{max}</span>}
        />
      )}
      {multiline ? (
        <AutoTextarea {...props} rows={rows} onChange={(e) => onChange({ ...value, [lang]: e.target.value })} />
      ) : (
        <input {...props} type="text" onChange={(e) => onChange({ ...value, [lang]: e.target.value })} />
      )}
    </div>
  );
}

/** A textarea that grows with its text, so long points are never cut off. */
function AutoTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [props.value, props.lang]);
  return <textarea ref={ref} {...props} className={`${props.className ?? ""} resize-none overflow-hidden`} />;
}

export function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Headings, each with a short list of points. */
export function SectionsEditor({
  sections,
  onChange,
  lang,
}: {
  sections: Section[];
  onChange: (sections: Section[]) => void;
  lang: Lang;
}) {
  const update = (i: number, patch: Partial<Section>) =>
    onChange(sections.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));

  return (
    <div className="space-y-4">
      {sections.map((section, i) => (
        <div key={i} className="rounded-lg border border-line p-3">
          <div className="flex items-center gap-1">
            <div className="min-w-0 flex-1">
              <TextField value={section.heading} onChange={(heading) => update(i, { heading })} lang={lang} className="font-semibold" />
            </div>
            <RemoveButton label="Remove this heading" onClick={() => onChange(sections.filter((_, idx) => idx !== i))} />
          </div>
          <ul className="mt-2 space-y-1.5 pl-3">
            {section.items.map((item, j) => (
              <li key={j} className="flex items-start gap-1">
                <span className="mt-2 w-4 shrink-0 text-xs text-ink-3">{j + 1}.</span>
                <div className="min-w-0 flex-1">
                  <TextField
                    value={item}
                    onChange={(next) => update(i, { items: section.items.map((it, k) => (k === j ? next : it)) })}
                    lang={lang}
                    multiline
                    rows={1}
                  />
                </div>
                <RemoveButton label="Remove point" onClick={() => update(i, { items: section.items.filter((_, k) => k !== j) })} />
              </li>
            ))}
          </ul>
          <div className="mt-2 pl-8">
            <AddButton onClick={() => update(i, { items: [...section.items, emptyText()] })}>Add point</AddButton>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Words a farmer may type; shown as removable chips. */
export function WordList({
  words,
  onAdd,
  onRemove,
  placeholder,
}: {
  words: string[];
  onAdd: (words: string[]) => void;
  onRemove: (word: string) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");
  function commit() {
    const next = draft
      .split(",")
      .map((w) => w.trim())
      .filter((w) => w && !words.includes(w));
    if (next.length) onAdd(next);
    setDraft("");
  }
  return (
    <div className="rounded-lg border border-line bg-white p-2 focus-within:border-brand-300 focus-within:ring-2 focus-within:ring-brand-100">
      <div className="flex flex-wrap gap-1.5">
        {words.map((w) => (
          <span key={w} dir="auto" className="inline-flex items-center gap-0.5 rounded-md bg-brand-50 py-0.5 pl-2 pr-0.5 text-xs text-brand-800">
            {w}
            <button
              type="button"
              aria-label={`Remove ${w}`}
              onClick={() => onRemove(w)}
              className="grid h-5 w-5 place-items-center rounded hover:bg-brand-100"
            >
              <CloseIcon width={11} height={11} />
            </button>
          </span>
        ))}
        <input
          value={draft}
          dir="auto"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commit();
            } else if (e.key === "Backspace" && !draft && words.length) onRemove(words[words.length - 1]);
          }}
          onBlur={commit}
          placeholder={words.length ? "Add more…" : placeholder}
          aria-label={placeholder}
          className="min-w-32 flex-1 bg-transparent px-1 py-0.5 text-sm outline-none placeholder:text-ink-3/60"
        />
      </div>
    </div>
  );
}
