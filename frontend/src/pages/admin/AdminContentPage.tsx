import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";

import { contentProblems, getContent, saveContent } from "../../api/adminClient";
import { errorMessage } from "../../api/client";
import { AdminPageHeader, btnPrimary, btnSecondary, ErrorNotice, LoadingBlocks, PillTabs } from "../../components/admin/ui";
import { AlertIcon, ArrowRightIcon, CheckIcon, CloseIcon, PlusIcon, SearchIcon, SettingsIcon, TrashIcon, WhatsAppIcon } from "../../components/icons";
import { Card, EntryEditor, IntroEditor, KnowledgeSettingsEditor, SourcePicker, TopicEditor } from "./content/Editors";
import { move } from "./content/fields";
import {
  COLLECTIONS,
  entryIssues,
  introIssues,
  LANG_META,
  LANGS,
  MAX_TOPICS,
  newEntry,
  newTopic,
  settingsIssues,
  topicIssues,
  translationStatus,
  uniqueId,
  type CollectionKind,
  type Intro,
  type KnowledgeEntry,
  type KnowledgeFile,
  type Lang,
  type Topic,
} from "./content/model";
import { AutoNote, BotText, Bubble, MenuRows, PhonePreview, sectionBlocks, topicAnswerText } from "./content/Preview";

type Item = Topic | KnowledgeEntry;
type Selection = { type: "record"; index: number } | { type: "intro" } | { type: "settings" };
type FileData = Record<string, unknown>;

/** Chatbot content: a list of cards; Edit opens one item on its own page (Shopify-style). */
export default function AdminContentPage() {
  // Content type and open item live in the URL, so a reload keeps the operator's place.
  const [params, setParams] = useSearchParams();
  const kind: CollectionKind = COLLECTIONS.some((c) => c.kind === params.get("type"))
    ? (params.get("type") as CollectionKind)
    : "credit";
  const config = COLLECTIONS.find((c) => c.kind === kind)!;

  const [data, setData] = useState<FileData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Edit page state: the open item, and the file as last saved (for Discard).
  const [open, setOpen] = useState<Selection | null>(null);
  const [snapshot, setSnapshot] = useState("");
  const [lang, setLang] = useState<Lang>("en");
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(params.get("preview") === "1");

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setLoadError(null);
    setSearch("");
    setOpen(null);
    getContent(config.filename)
      .then((d) => {
        if (cancelled) return;
        const file = d as FileData;
        setData(file);
        setSnapshot(JSON.stringify(file));
        const item = params.get("item");
        const index = ((file[config.key] as { id: string }[]) ?? []).findIndex((r) => r.id === item);
        if (item === "intro" || item === "settings") openItem({ type: item });
        else if (index >= 0) openItem({ type: "record", index });
      })
      .catch((err) => !cancelled && setLoadError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.filename]);

  const records = useMemo(() => ((data?.[config.key] as Item[]) ?? []) as Item[], [data, config.key]);
  const savedIds = useMemo(() => {
    try {
      return new Set((((JSON.parse(snapshot || "{}") as FileData)[config.key] as { id: string }[]) ?? []).map((r) => r.id));
    } catch {
      return new Set<string>();
    }
  }, [snapshot, config.key]);

  const kbFile = kind === "kb" ? (data as unknown as KnowledgeFile | null) : null;
  // Certifications and credit can both have guidance shown above their list of topics.
  const intro = kind !== "kb" ? (data?.intro as Intro | undefined) : undefined;
  const sourceIds = Object.keys(kbFile?.sources ?? {});
  const allIds = records.map((r) => r.id);
  const issuesFor = (r: Item) => (kind === "kb" ? entryIssues(r as KnowledgeEntry, allIds, sourceIds) : topicIssues(r as Topic, allIds));
  const pinnedIssues = intro ? introIssues(intro) : kbFile ? settingsIssues(kbFile) : [];

  const openRecord = open?.type === "record" ? records[open.index] : undefined;
  const changed = data !== null && JSON.stringify(data) !== snapshot;
  const isNew = openRecord !== undefined && !savedIds.has(openRecord.id);

  // Keep ?type=…&item=… in the address bar.
  const openKey = data === null || open === null ? null : open.type === "record" ? (openRecord?.id ?? null) : open.type;
  useEffect(() => {
    if (data === null) return;
    const next: Record<string, string> = { type: kind };
    if (openKey) next.item = openKey;
    if (params.get("item") !== (next.item ?? null) || params.get("type") !== kind) setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openKey, kind, data === null]);

  useEffect(() => {
    if (!changed) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [changed]);

  /* ---------- actions ---------- */

  function openItem(selection: Selection) {
    setOpen(selection);
    setLang("en");
    setProblems([]);
    setSavedAt(null);
    window.scrollTo(0, 0);
  }

  function addRecord() {
    if (!data) return;
    const id = uniqueId(kind === "kb" ? "new-answer" : `new-${config.singular}`, allIds);
    const item = kind === "kb" ? newEntry(id, sourceIds[0]) : newTopic(id, kind === "cert");
    setData({ ...data, [config.key]: [...records, item] });
    openItem({ type: "record", index: records.length });
  }

  function backToList() {
    if (changed && !window.confirm("You have unsaved changes. Leave without saving?")) return;
    if (changed) setData(JSON.parse(snapshot) as FileData);
    setOpen(null);
    setProblems([]);
  }

  function discard() {
    if (!window.confirm("Discard your changes?")) return;
    setData(JSON.parse(snapshot) as FileData);
    setProblems([]);
    if (isNew) setOpen(null); // the new item no longer exists
  }

  // New items get their id from their English name; saved ids never change (usage logs refer to them).
  function updateRecord(index: number, record: Item) {
    if (!savedIds.has(records[index].id)) {
      const slug = slugify(kind === "kb" ? (record as KnowledgeEntry).question.en : (record as Topic).label.en);
      if (slug) {
        const others = allIds.filter((_, i) => i !== index);
        record = { ...record, id: others.includes(slug) ? uniqueId(slug, others) : slug };
      }
    }
    setData((d) => (d ? { ...d, [config.key]: records.map((r, i) => (i === index ? record : r)) } : d));
    setSavedAt(null);
  }

  function setPosition(index: number, to: number) {
    setData((d) => (d ? { ...d, [config.key]: move(records, index, to) } : d));
    setOpen({ type: "record", index: to });
  }

  async function persist(next: FileData): Promise<boolean> {
    setSaving(true);
    setProblems([]);
    try {
      const saved = (await saveContent(config.filename, next)) as FileData;
      setData(saved);
      setSnapshot(JSON.stringify(saved));
      setSavedAt(new Date());
      return true;
    } catch (err) {
      const list = contentProblems(err);
      setProblems(list.length ? list : [errorMessage(err)]);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSave() {
    if (!data || !open) return;
    const issues = open.type === "record" ? (openRecord ? issuesFor(openRecord) : []) : pinnedIssues;
    if (issues.length) {
      setProblems(issues);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    await persist(data);
  }

  async function handleDelete() {
    if (!data || open?.type !== "record" || !openRecord) return;
    if (!window.confirm(`Delete "${itemName(openRecord, kind) || "this item"}"? This cannot be undone.`)) return;
    const base = JSON.parse(snapshot) as FileData; // delete from the saved version, without unsaved edits
    const list = (base[config.key] as Item[]) ?? [];
    if (!list.some((r) => r.id === openRecord.id)) {
      setData(base);
      setOpen(null);
      return;
    }
    if (await persist({ ...base, [config.key]: list.filter((r) => r.id !== openRecord.id) })) setOpen(null);
  }

  function switchType(next: CollectionKind) {
    if (next !== kind) setParams({ type: next });
  }

  /* ---------- edit page ---------- */

  if (data && open && (open.type !== "record" || openRecord)) {
    const title =
      open.type === "intro" ? "Introduction text" : open.type === "settings" ? "Settings & sources" : itemName(openRecord!, kind) || `New ${config.singular}`;
    const status = translationStatus(open.type === "record" ? openRecord : open.type === "intro" ? intro : kbFile?.sources);
    const langSwitch = <LanguageTabs value={lang} onChange={setLang} status={status} />;

    return (
      <div className="space-y-5 pb-10">
        {/* Page header: back link, heading, and Save (stays visible while scrolling) */}
        <div className="sticky top-16 z-20 -mx-4 border-b border-line bg-soil/95 px-4 pb-5 pt-2 backdrop-blur sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10 lg:pt-3">
          <button
            type="button"
            onClick={backToList}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-3 transition-colors hover:text-brand-700"
          >
            <ArrowRightIcon width={15} height={15} className="rotate-180" /> {config.label}
          </button>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-wheat-700">
                {open.type === "record" ? `${isNew ? "New" : "Edit"} ${config.singular}` : config.label}
              </p>
              <h1 className="font-display mt-1.5 truncate text-3xl font-semibold text-brand-950">{title}</h1>
            </div>
            <div className="flex items-center gap-3">
              {changed ? (
                <span className="hidden items-center gap-1.5 text-[13px] text-ink-3 sm:inline-flex">
                  <span className="h-2 w-2 rounded-full bg-wheat-500" /> Unsaved changes
                </span>
              ) : (
                savedAt && (
                  <span className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-700">
                    <CheckIcon width={14} height={14} /> Saved
                  </span>
                )
              )}
              <button type="button" onClick={discard} disabled={!changed || saving} className={`${btnSecondary} !px-4 !py-2`}>
                Discard
              </button>
              <button type="button" onClick={handleSave} disabled={!changed || saving} className={`${btnPrimary} !px-5 !py-2`}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>

        {problems.length > 0 && <Problems problems={problems} />}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          {/* Main column */}
          <div className="min-w-0 space-y-5">
            {open.type === "intro" && intro ? (
              <IntroEditor intro={intro} onChange={(next) => setData((d) => (d ? { ...d, intro: next } : d))} lang={lang} langSwitch={langSwitch} />
            ) : open.type === "settings" && kbFile ? (
              <KnowledgeSettingsEditor
                file={kbFile}
                onChange={(next) => setData(next as unknown as FileData)}
                lang={lang}
                langSwitch={langSwitch}
                usedSources={new Set(kbFile.entries.map((e) => e.source).filter((s): s is string => !!s))}
              />
            ) : open.type === "record" && kind === "kb" ? (
              <EntryEditor entry={openRecord as KnowledgeEntry} onChange={(n) => updateRecord(open.index, n)} lang={lang} langSwitch={langSwitch} />
            ) : open.type === "record" ? (
              <TopicEditor
                topic={openRecord as Topic}
                onChange={(n) => updateRecord(open.index, n)}
                lang={lang}
                langSwitch={langSwitch}
                withAliases={kind === "cert"}
              />
            ) : null}
          </div>

          {/* Side column */}
          <aside className="space-y-5 lg:sticky lg:top-40">
            <Card title="Status">
              <p className="flex items-center gap-2 text-sm">
                <span className={`h-2 w-2 rounded-full ${isNew ? "bg-ink-3" : changed ? "bg-wheat-500" : "bg-brand-500"}`} />
                <span className="text-ink">{isNew ? "Not live yet" : changed ? "Unsaved changes" : "Live in the chatbot"}</span>
              </p>
              {open.type === "record" && kind !== "kb" && (
                <label className="block">
                  <span className="mb-1 block text-[13px] font-medium text-ink-2">Position in menu</span>
                  <select
                    value={open.index}
                    onChange={(e) => setPosition(open.index, Number(e.target.value))}
                    className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm"
                  >
                    {records.map((r, i) => (
                      <option key={i} value={i}>
                        {i + 1}
                        {i !== open.index ? ` (now: ${itemName(r, kind) || "untitled"})` : ""}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </Card>

            {open.type !== "settings" && (
              <Card title="Translations">
                <ul className="-my-1 divide-y divide-line">
                  {LANGS.map((l) => (
                    <li key={l}>
                      <button type="button" onClick={() => setLang(l)} className="flex w-full items-center justify-between py-2 text-sm">
                        <span className={l === lang ? "font-semibold text-brand-700" : "text-ink"}>{LANG_META[l].name}</span>
                        {status[l] ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-700">
                            <CheckIcon width={13} height={13} /> Complete
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-wheat-700">Missing</span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {open.type === "record" && kind === "kb" && (
              <Card title="Source">
                <SourcePicker
                  value={(openRecord as KnowledgeEntry).source}
                  sources={kbFile?.sources ?? {}}
                  onChange={(source) => updateRecord(open.index, { ...(openRecord as KnowledgeEntry), source })}
                />
              </Card>
            )}

            {open.type !== "settings" && (
              <Card title="Preview">
                <p className="text-[13px] text-ink-2">See exactly what farmers receive on WhatsApp.</p>
                <button type="button" onClick={() => setPreviewOpen(true)} className={`${btnSecondary} w-full !py-1.5`}>
                  Preview on phone
                </button>
              </Card>
            )}

            {open.type === "record" && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-negative/30 bg-white px-4 py-1.5 text-sm font-medium text-negative transition hover:bg-negative/5"
              >
                <TrashIcon width={15} height={15} /> Delete {config.singular}
              </button>
            )}
          </aside>
        </div>

        {previewOpen && open.type !== "settings" && (
          <PreviewModal lang={lang} onLang={setLang} onClose={() => setPreviewOpen(false)}>
            <PreviewBody kind={kind} open={open} records={records} intro={intro} lang={lang} />
          </PreviewModal>
        )}
      </div>
    );
  }

  /* ---------- list page ---------- */

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Chatbot content"
        title="Content"
        intro="Change what the chatbot tells farmers. Changes go live as soon as you save."
      />

      <PillTabs
        label="Content type"
        options={COLLECTIONS.map((c) => ({ value: c.kind, label: c.label }))}
        value={kind}
        onChange={switchType}
      />

      {loadError && <ErrorNotice>{loadError}</ErrorNotice>}
      {!data && !loadError && <LoadingBlocks rows={3} />}

      {data && (
        <ListView
          kind={kind}
          description={config.description}
          singular={config.singular}
          records={records}
          search={search}
          onSearch={setSearch}
          onOpen={(index) => openItem({ type: "record", index })}
          onOpenPinned={() => openItem(kind === "kb" ? { type: "settings" } : { type: "intro" })}
          hasPinned={kind === "kb" || !!intro}
          pinnedIssues={pinnedIssues.length}
          issuesFor={issuesFor}
          onAdd={addRecord}
        />
      )}
    </div>
  );
}

/* ---------- pieces ---------- */

function LanguageTabs({ value, onChange, status }: { value: Lang; onChange: (l: Lang) => void; status: Record<Lang, boolean> }) {
  return (
    <div role="tablist" aria-label="Language" className="inline-flex gap-0.5 rounded-lg border border-line bg-canvas p-0.5 text-[13px] font-medium">
      {LANGS.map((l) => {
        const active = l === value;
        return (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(l)}
            className={`relative rounded-md px-2.5 py-1 transition-colors ${active ? "bg-white text-ink shadow-sm" : "text-ink-3 hover:text-ink"}`}
          >
            {l === "en" ? "English" : LANG_META[l].native}
            {!status[l] && (
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-wheat-500 ring-2 ring-canvas" title={`${LANG_META[l].name} missing`} />
            )}
          </button>
        );
      })}
    </div>
  );
}

function Problems({ problems }: { problems: string[] }) {
  return (
    <div role="alert" className="rounded-xl border border-negative/25 bg-negative/5 px-4 py-3 text-sm">
      <p className="flex items-center gap-1.5 font-semibold text-negative">
        <AlertIcon width={16} height={16} /> Not saved. Please fix:
      </p>
      <ul className="mt-1 list-disc space-y-0.5 pl-6 text-ink-2">
        {problems.slice(0, 6).map((p, i) => (
          <li key={i}>{p}</li>
        ))}
        {problems.length > 6 && <li>…and {problems.length - 6} more</li>}
      </ul>
    </div>
  );
}

function PreviewModal({ lang, onLang, onClose, children }: { lang: Lang; onLang: (l: Lang) => void; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label="WhatsApp preview">
      <div className="fixed inset-0 bg-brand-950/50 backdrop-blur-sm" onClick={onClose} />
      {/* min-h-full + centring keeps the whole dialog on screen; on very short screens it scrolls from the top */}
      <div className="pointer-events-none relative flex min-h-full items-center justify-center p-4">
        <div className="pointer-events-auto w-full max-w-[400px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <header className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#25d366]/15 text-[#128c4b]">
              <WhatsAppIcon width={18} height={18} />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <h2 className="text-sm font-semibold text-ink">WhatsApp preview</h2>
              <p className="text-xs text-ink-3">How farmers will see this message</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Close preview" className="grid h-8 w-8 place-items-center rounded-lg text-ink-3 hover:bg-canvas hover:text-ink">
              <CloseIcon width={18} height={18} />
            </button>
          </header>
          <div className="bg-gradient-to-b from-soil to-brand-50/60 px-4 pb-5 pt-3">
            <div className="mb-3 flex justify-center">
              <LanguageTabs value={lang} onChange={onLang} status={{ en: true, ur: true, sd: true }} />
            </div>
            <PhonePreview lang={lang}>{children}</PhonePreview>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- list of cards ---------- */

function ListView({
  kind,
  description,
  singular,
  records,
  search,
  onSearch,
  onOpen,
  onOpenPinned,
  hasPinned,
  pinnedIssues,
  issuesFor,
  onAdd,
}: {
  kind: CollectionKind;
  description: string;
  singular: string;
  records: Item[];
  search: string;
  onSearch: (s: string) => void;
  onOpen: (index: number) => void;
  onOpenPinned: () => void;
  hasPinned: boolean;
  pinnedIssues: number;
  issuesFor: (r: Item) => string[];
  onAdd: () => void;
}) {
  const q = search.trim().toLowerCase();
  const visible = records.map((r, index) => ({ r, index })).filter(({ r }) => !q || JSON.stringify(r).toLowerCase().includes(q));
  const menuFull = kind !== "kb" && records.length >= MAX_TOPICS;

  return (
    <div className="space-y-5">
      <p className="text-ink-2">{description}</p>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-60 flex-1">
          <SearchIcon width={18} height={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search"
            aria-label="Search"
            className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
          />
        </label>
        <button
          type="button"
          onClick={onAdd}
          disabled={menuFull}
          title={menuFull ? `The WhatsApp menu is full (${MAX_TOPICS} items). Delete one first.` : undefined}
          className={btnPrimary}
        >
          <PlusIcon width={18} height={18} /> Add {singular}
        </button>
      </div>
      {menuFull && <p className="text-sm text-ink-3">The WhatsApp menu is full ({MAX_TOPICS} items). Delete one to add another.</p>}

      {hasPinned && !q && (
        <button
          type="button"
          onClick={onOpenPinned}
          className="group flex w-full items-center gap-4 rounded-2xl border border-wheat-300/70 bg-wheat-100/40 p-5 text-left transition hover:border-wheat-500 hover:bg-wheat-100/70"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-wheat-700">
            <SettingsIcon width={20} height={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink">{kind === "kb" ? "Settings & sources" : "Introduction text"}</span>
            <span className="block text-sm text-ink-2">
              {kind === "kb"
                ? "How strict matching is, and the sources answers can name"
                : `The guidance shown above the list of ${kind === "cert" ? "certifications" : "credit programmes"}`}
            </span>
          </span>
          {pinnedIssues > 0 && <StatusPill tone="bad">Needs fixing</StatusPill>}
          <span className="text-sm font-semibold text-brand-700 group-hover:text-brand-900">Edit →</span>
        </button>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {visible.map(({ r, index }) => {
          const status = translationStatus(r);
          const missing = LANGS.filter((l) => !status[l]);
          const hasErrors = issuesFor(r).some((i) => !i.includes("missing"));
          return (
            <button
              key={index}
              type="button"
              onClick={() => onOpen(index)}
              className="group flex flex-col rounded-2xl border border-line bg-white p-5 text-left shadow-sm shadow-brand-950/[0.03] transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
            >
              <div className="flex items-start gap-3">
                {kind !== "kb" && (
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                    {index + 1}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-brand-950">{itemName(r, kind) || "Untitled"}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-2">{plain(itemSnippet(r, kind)) || "No text yet"}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {hasErrors ? (
                  <StatusPill tone="bad">Needs fixing</StatusPill>
                ) : missing.length ? (
                  <StatusPill tone="warn">{missing.map((l) => LANG_META[l].name).join(" & ")} missing</StatusPill>
                ) : (
                  <StatusPill tone="good">All 3 languages</StatusPill>
                )}
                <span className="ml-auto text-sm font-semibold text-brand-700 group-hover:text-brand-900">Edit →</span>
              </div>
            </button>
          );
        })}
      </div>
      {visible.length === 0 && <p className="py-10 text-center text-ink-3">Nothing found for “{search}”.</p>}
    </div>
  );
}

/* ---------- helpers ---------- */

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}

function plain(text: string): string {
  return text.replace(/[*_]/g, "");
}

function itemName(r: Item, kind: CollectionKind): string {
  const text = kind === "kb" ? (r as KnowledgeEntry).question : (r as Topic).label;
  return text?.en?.trim() ?? "";
}

function itemSnippet(r: Item, kind: CollectionKind): string {
  return (kind === "kb" ? (r as KnowledgeEntry).answer?.en : (r as Topic).summary?.en) ?? "";
}

function StatusPill({ tone, children }: { tone: "good" | "warn" | "bad"; children: ReactNode }) {
  const cls = {
    good: "bg-brand-50 text-brand-700",
    warn: "bg-wheat-100 text-wheat-700",
    bad: "bg-negative/10 text-negative",
  }[tone];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>
      {tone === "good" ? <CheckIcon width={13} height={13} /> : <AlertIcon width={13} height={13} />}
      {children}
    </span>
  );
}

function PreviewBody({
  kind,
  open,
  records,
  intro,
  lang,
}: {
  kind: CollectionKind;
  open: Selection;
  records: Item[];
  intro?: Intro;
  lang: Lang;
}) {
  if (kind === "kb") {
    if (open.type !== "record") return null;
    const entry = records[open.index] as KnowledgeEntry | undefined;
    if (!entry) return null;
    return (
      <>
        <Bubble me>{entry.question[lang] || "…"}</Bubble>
        <Bubble>
          <BotText text={entry.answer[lang] || "…"} />
          <AutoNote>“Was this helpful?” buttons are added automatically.</AutoNote>
        </Bubble>
      </>
    );
  }

  const topics = records as Topic[];
  const labels = topics.map((t) => t.label[lang]);
  const introText = intro ? [intro.summary[lang] || "…", ...sectionBlocks(intro.sections, lang)].join("\n\n") : "";

  if (open.type === "intro") {
    return (
      <Bubble>
        <BotText text={introText} />
        <MenuRows labels={labels} />
      </Bubble>
    );
  }
  if (open.type !== "record") return null;
  const topic = topics[open.index];
  if (!topic) return null;
  return (
    <>
      <Bubble>
        <MenuRows title={kind === "cert" ? "Certifications" : "Credit information"} labels={labels} highlight={open.index} />
      </Bubble>
      <Bubble me>{topic.label[lang] || "…"}</Bubble>
      <Bubble>
        <BotText text={topicAnswerText(topic, lang)} />
        <AutoNote>A short disclaimer and “Was this helpful?” buttons are added automatically.</AutoNote>
      </Bubble>
    </>
  );
}
