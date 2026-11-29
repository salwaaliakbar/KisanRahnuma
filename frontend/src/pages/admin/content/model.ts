// Shapes of the admin-editable content files (backend/app/data/*.json) and the client-side checks
// that mirror backend/app/services/content_validation.py, so the editor can flag problems while
// the operator types. The server re-checks everything on save and stays the authority.

export const LANGS = ["en", "ur", "sd"] as const;
export type Lang = (typeof LANGS)[number];
export type LText = Record<Lang, string>;

export const LANG_META: Record<Lang, { name: string; native: string; rtl: boolean }> = {
  en: { name: "English", native: "English", rtl: false },
  ur: { name: "Urdu", native: "اردو", rtl: true },
  sd: { name: "Sindhi", native: "سنڌي", rtl: true },
};

/** WhatsApp list-row titles (app/domain/messages.py MAX_OPTION_LABEL). */
export const MAX_LABEL = 24;
/** A topic menu holds every topic plus Home in one 10-row list. */
export const MAX_TOPICS = 9;

export interface Section {
  heading: LText;
  items: LText[];
}

export interface Topic {
  id: string;
  label: LText;
  title: LText;
  summary: LText;
  sections: Section[];
  aliases?: string[];
  [extra: string]: unknown; // _status and other notes are kept as-is
}

export interface Intro {
  summary: LText;
  sections: Section[];
  [extra: string]: unknown;
}

export interface KnowledgeEntry {
  id: string;
  question: LText;
  answer: LText;
  keywords: Record<string, number>;
  source?: string;
  [extra: string]: unknown;
}

export interface TopicFile {
  intro?: Intro;
  [key: string]: unknown;
}

export interface KnowledgeFile {
  min_score?: number;
  sources?: Record<string, LText>;
  entries: KnowledgeEntry[];
  [key: string]: unknown;
}

export type CollectionKind = "credit" | "cert" | "kb";

export interface CollectionConfig {
  kind: CollectionKind;
  filename: string;
  key: "programmes" | "certifications" | "entries";
  label: string;
  singular: string;
  description: string;
}

export const COLLECTIONS: CollectionConfig[] = [
  {
    kind: "credit",
    filename: "credit_info.json",
    key: "programmes",
    label: "Credit programmes",
    singular: "programme",
    description: "Loan and credit schemes listed under Credit Information in the chatbot menu.",
  },
  {
    kind: "cert",
    filename: "certifications.json",
    key: "certifications",
    label: "Certifications",
    singular: "certification",
    description: "Crop certificates listed under Certifications, with the guidance shown above the list.",
  },
  {
    kind: "kb",
    filename: "knowledge_base.json",
    key: "entries",
    label: "Knowledge base",
    singular: "answer",
    description: "Answers for Ask Anything. A farmer's question is matched to an answer by its keywords.",
  },
];

export const emptyText = (): LText => ({ en: "", ur: "", sd: "" });

export function newTopic(id: string, withAliases: boolean): Topic {
  return {
    id,
    label: emptyText(),
    title: emptyText(),
    summary: emptyText(),
    sections: [{ heading: emptyText(), items: [emptyText()] }],
    ...(withAliases ? { aliases: [] } : {}),
  };
}

export function newEntry(id: string, source?: string): KnowledgeEntry {
  return { id, question: emptyText(), answer: emptyText(), keywords: {}, ...(source ? { source } : {}) };
}

export function uniqueId(base: string, taken: string[]): string {
  let n = 1;
  while (taken.includes(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/* ---------- checks ---------- */

const ID_RE = /^[a-z0-9][a-z0-9_-]*$/;

function missingLangs(text: LText | undefined): Lang[] {
  return LANGS.filter((l) => !text?.[l]?.trim());
}

function checkText(issues: string[], name: string, text: LText | undefined, max?: number) {
  const missing = missingLangs(text);
  if (missing.length) issues.push(`${name}: ${missing.map((l) => LANG_META[l].name).join(" & ")} text missing`);
  if (max)
    for (const l of LANGS)
      if ((text?.[l]?.length ?? 0) > max) issues.push(`${name} (${LANG_META[l].name}) is longer than ${max} letters`);
}

function checkSections(issues: string[], sections: Section[] | undefined) {
  (sections ?? []).forEach((s, i) => {
    checkText(issues, `Heading ${i + 1}`, s.heading);
    if (!s.items.length) issues.push(`Heading ${i + 1} needs at least one point`);
    s.items.forEach((item, j) => checkText(issues, `Heading ${i + 1}, point ${j + 1}`, item));
  });
}

function checkId(issues: string[], id: string, allIds: string[]) {
  if (!ID_RE.test(id)) issues.push("Internal ID is not valid");
  else if (allIds.filter((x) => x === id).length > 1) issues.push("Another item already has this name; change the English name");
}

export function topicIssues(topic: Topic, allIds: string[]): string[] {
  const issues: string[] = [];
  checkId(issues, topic.id, allIds);
  checkText(issues, "Button name", topic.label, MAX_LABEL);
  checkText(issues, "Title", topic.title);
  checkText(issues, "Short description", topic.summary);
  checkSections(issues, topic.sections);
  return issues;
}

export function introIssues(intro: Intro): string[] {
  const issues: string[] = [];
  checkText(issues, "Introduction text", intro.summary);
  checkSections(issues, intro.sections);
  return issues;
}

export function entryIssues(entry: KnowledgeEntry, allIds: string[], sources: string[]): string[] {
  const issues: string[] = [];
  checkId(issues, entry.id, allIds);
  checkText(issues, "Question", entry.question);
  checkText(issues, "Answer", entry.answer);
  if (!Object.keys(entry.keywords ?? {}).length) issues.push("Add at least one word that finds this answer");
  if (entry.source && !sources.includes(entry.source)) issues.push(`Unknown source '${entry.source}'`);
  return issues;
}

export function settingsIssues(file: KnowledgeFile): string[] {
  const issues: string[] = [];
  if (!(typeof file.min_score === "number" && file.min_score > 0)) issues.push("Words that must match: enter a number of 1 or more");
  Object.entries(file.sources ?? {}).forEach(([id, text]) => checkText(issues, `Source '${id}'`, text));
  return issues;
}

/** How many of the three languages are filled in across every translatable field of a record. */
export function translationStatus(value: unknown): Record<Lang, boolean> {
  const done: Record<Lang, boolean> = { en: true, ur: true, sd: true };
  const walk = (v: unknown, key = "") => {
    if (key === "keywords") return;
    if (Array.isArray(v)) v.forEach((x) => walk(x));
    else if (v && typeof v === "object") {
      const obj = v as Record<string, unknown>;
      if (LANGS.every((l) => l in obj)) {
        LANGS.forEach((l) => {
          if (!String(obj[l] ?? "").trim()) done[l] = false;
        });
      } else Object.entries(obj).forEach(([k, x]) => walk(x, k));
    }
  };
  walk(value);
  return done;
}
