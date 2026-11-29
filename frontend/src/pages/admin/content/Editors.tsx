import type { ReactNode } from "react";

import { AddButton, FieldLabel, fieldCls, SectionsEditor, TextField, WordList } from "./fields";
import { emptyText, MAX_LABEL, type Intro, type KnowledgeEntry, type KnowledgeFile, type Lang, type LText, type Section, type Topic } from "./model";

/** A Shopify-style card: small title bar, optional action on the right, padded body. */
export function Card({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(11,37,20,0.04)]">
      <header className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {action}
      </header>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

function DetailsCard({ sections, onChange, lang }: { sections: Section[]; onChange: (s: Section[]) => void; lang: Lang }) {
  return (
    <Card
      title="Details"
      action={<AddButton onClick={() => onChange([...sections, { heading: emptyText(), items: [emptyText()] }])}>Add heading</AddButton>}
    >
      {sections.length === 0 ? (
        <p className="text-sm text-ink-3">No details yet. Add a heading with a few points, for example “Who can apply”.</p>
      ) : (
        <SectionsEditor sections={sections} onChange={onChange} lang={lang} />
      )}
    </Card>
  );
}

/* ---------- credit programme / certification ---------- */

export function TopicEditor({
  topic,
  onChange,
  lang,
  langSwitch,
  withAliases,
}: {
  topic: Topic;
  onChange: (topic: Topic) => void;
  lang: Lang;
  langSwitch: ReactNode;
  withAliases: boolean;
}) {
  const set = <K extends keyof Topic>(key: K, value: Topic[K]) => onChange({ ...topic, [key]: value });
  return (
    <>
      <Card title="Content" action={langSwitch}>
        <TextField label="Button name" value={topic.label} onChange={(v) => set("label", v)} lang={lang} max={MAX_LABEL} />
        <TextField label="Title" value={topic.title} onChange={(v) => set("title", v)} lang={lang} />
        <TextField label="Description" value={topic.summary} onChange={(v) => set("summary", v)} lang={lang} multiline />
      </Card>
      <DetailsCard sections={topic.sections} onChange={(v) => set("sections", v)} lang={lang} />
      {withAliases && (
        <Card title="Search words">
          <div>
            <FieldLabel label="Other words farmers may type for this" hint="Optional, any language" />
            <WordList
              words={topic.aliases ?? []}
              onAdd={(w) => set("aliases", [...(topic.aliases ?? []), ...w])}
              onRemove={(w) => set("aliases", (topic.aliases ?? []).filter((x) => x !== w))}
              placeholder="e.g. better cotton, kapas"
            />
          </div>
        </Card>
      )}
    </>
  );
}

/* ---------- certification introduction ---------- */

export function IntroEditor({ intro, onChange, lang, langSwitch }: { intro: Intro; onChange: (intro: Intro) => void; lang: Lang; langSwitch: ReactNode }) {
  return (
    <>
      <Card title="Content" action={langSwitch}>
        <TextField label="Introduction" value={intro.summary} onChange={(summary) => onChange({ ...intro, summary })} lang={lang} multiline />
      </Card>
      <DetailsCard sections={intro.sections} onChange={(sections) => onChange({ ...intro, sections })} lang={lang} />
    </>
  );
}

/* ---------- knowledge base answer ---------- */

export function EntryEditor({
  entry,
  onChange,
  lang,
  langSwitch,
}: {
  entry: KnowledgeEntry;
  onChange: (entry: KnowledgeEntry) => void;
  lang: Lang;
  langSwitch: ReactNode;
}) {
  const set = <K extends keyof KnowledgeEntry>(key: K, value: KnowledgeEntry[K]) => onChange({ ...entry, [key]: value });
  const keywords = entry.keywords ?? {};
  return (
    <>
      <Card title="Content" action={langSwitch}>
        <TextField label="Farmer's question" value={entry.question} onChange={(v) => set("question", v)} lang={lang} />
        <TextField label="Answer" value={entry.answer} onChange={(v) => set("answer", v)} lang={lang} multiline rows={5} />
      </Card>
      <Card title="Matching words">
        <p className="-mt-1 text-[13px] text-ink-3">
          When a farmer's message contains these words, this answer is sent. Add them in English, Urdu and Sindhi.
        </p>
        <WordList
          words={Object.keys(keywords)}
          onAdd={(words) => {
            const next = { ...keywords };
            words.forEach((w) => (next[w.toLowerCase()] = next[w.toLowerCase()] ?? 1));
            set("keywords", next);
          }}
          onRemove={(w) => {
            const next = { ...keywords };
            delete next[w];
            set("keywords", next);
          }}
          placeholder="e.g. wheat, gandum, گندم"
        />
      </Card>
    </>
  );
}

/** Knowledge-base source picker, shown in the side column. */
export function SourcePicker({ value, sources, onChange }: { value?: string; sources: Record<string, LText>; onChange: (v?: string) => void }) {
  return (
    <select value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)} aria-label="Source" className={fieldCls}>
      <option value="">No source</option>
      {Object.entries(sources).map(([id, text]) => (
        <option key={id} value={id}>
          {text.en || id}
        </option>
      ))}
    </select>
  );
}

/* ---------- knowledge base settings ---------- */

export function KnowledgeSettingsEditor({
  file,
  onChange,
  lang,
  langSwitch,
  usedSources,
}: {
  file: KnowledgeFile;
  onChange: (file: KnowledgeFile) => void;
  lang: Lang;
  langSwitch: ReactNode;
  usedSources: Set<string>;
}) {
  const sources = file.sources ?? {};
  const setSources = (next: Record<string, LText>) => onChange({ ...file, sources: next });

  function addSource() {
    let n = 1;
    while (`source_${n}` in sources) n++;
    setSources({ ...sources, [`source_${n}`]: emptyText() });
  }

  return (
    <>
      <Card title="Matching">
        <div>
          <FieldLabel label="Matching words needed" />
          <input
            type="number"
            min={1}
            step={1}
            value={file.min_score ?? 2}
            onChange={(e) => onChange({ ...file, min_score: Number(e.target.value) })}
            aria-label="Matching words needed"
            className={`${fieldCls} w-24`}
          />
          <p className="mt-1.5 text-[13px] text-ink-3">
            How many of an answer's words a message must contain before the answer is sent. Higher means fewer but surer answers.
          </p>
        </div>
      </Card>

      <Card title="Sources" action={langSwitch}>
        {Object.entries(sources).map(([id, text]) => (
          <div key={id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <TextField value={text} onChange={(v) => setSources({ ...sources, [id]: v })} lang={lang} />
            </div>
            <button
              type="button"
              disabled={usedSources.has(id)}
              title={usedSources.has(id) ? "Used by an answer" : undefined}
              onClick={() => {
                const next = { ...sources };
                delete next[id];
                setSources(next);
              }}
              className="text-[13px] font-medium text-negative hover:underline disabled:cursor-not-allowed disabled:text-ink-3 disabled:no-underline"
            >
              {usedSources.has(id) ? "In use" : "Remove"}
            </button>
          </div>
        ))}
        <AddButton onClick={addSource}>Add source</AddButton>
      </Card>
    </>
  );
}
