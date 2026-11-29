import { useEffect, useState } from "react";

import { getMessageUsage, getSummary } from "../../api/adminClient";
import { errorMessage } from "../../api/client";
import { AdminPageHeader, Badge, ErrorNotice, LoadingBlocks, Panel, PillTabs, StatTile } from "../../components/admin/ui";
import {
  ChartIcon,
  ChatIcon,
  RefreshIcon,
  ShieldIcon,
  ThumbUpIcon,
  UserPlusIcon,
  UsersIcon,
  WhatsAppIcon,
} from "../../components/icons";
import type { DashboardSummary, MessageUsage } from "../../types/admin";

const WINDOWS = [7, 14, 30, 90].map((d) => ({ value: d, label: `${d} days` }));

export default function AdminOverviewPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [messages, setMessages] = useState<MessageUsage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState(7);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    Promise.all([getSummary(days), getMessageUsage()])
      .then(([s, m]) => {
        if (cancelled) return;
        setSummary(s);
        setMessages(m);
      })
      .catch((err) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [days]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Dashboard"
        title="Overview"
        intro="How farmers are using KisanRahnuma. Usage is counted only for farmers who gave consent."
        actions={<PillTabs label="Time window" options={WINDOWS} value={days} onChange={setDays} />}
      />

      {error && <ErrorNotice>{error}</ErrorNotice>}
      {!error && (!summary || !messages) && <LoadingBlocks rows={3} />}

      {summary && messages && !error && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatTile icon={UsersIcon} label="Total farmers" value={summary.total_farmers} hint="All time" />
            <StatTile icon={UserPlusIcon} label="New farmers" value={summary.new_farmers} hint={`Last ${days} days`} />
            <StatTile icon={RefreshIcon} label="Active farmers" value={summary.active_farmers} hint={`Last ${days} days`} />
            <StatTile
              icon={WhatsAppIcon}
              label="WhatsApp sent"
              value={messages.whatsapp_sent}
              hint={`of ${messages.whatsapp_free_limit.toLocaleString()} free this month`}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Service usage" icon={ChartIcon}>
              <UsageBars items={summary.service_usage.map((s) => ({ key: s.service, label: s.label, value: s.count }))} />
            </Panel>

            <Panel title="WhatsApp messages this month" icon={WhatsAppIcon}>
              <QuotaMeter usage={messages} />
            </Panel>

            <Panel title="Feedback" icon={ThumbUpIcon}>
              <FeedbackSplit helpful={summary.feedback.helpful} notHelpful={summary.feedback.not_helpful} />
              {summary.feedback.by_service.length > 0 && (
                <table className="mt-5 w-full text-sm">
                  <thead className="text-left text-xs uppercase tracking-wide text-ink-3">
                    <tr>
                      <th className="pb-2 font-medium">Service</th>
                      <th className="pb-2 text-right font-medium">Helpful</th>
                      <th className="pb-2 text-right font-medium">Not helpful</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.feedback.by_service.map((s) => (
                      <tr key={s.service} className="border-t border-line">
                        <td className="py-2 text-ink-2">{s.label}</td>
                        <td className="py-2 text-right font-medium tabular-nums">{s.helpful}</td>
                        <td className="py-2 text-right font-medium tabular-nums">{s.not_helpful}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Panel>

            <Panel title="Consent" icon={ShieldIcon}>
              <ConsentGroup
                title="Usage recording"
                rows={[
                  { label: "Allowed", value: summary.consent.usage_allowed, tone: "good" },
                  { label: "Declined", value: summary.consent.usage_declined, tone: "bad" },
                  { label: "Not answered", value: summary.consent.usage_pending, tone: "neutral" },
                ]}
              />
              <ConsentGroup
                title="Weekly updates"
                rows={[
                  { label: "Opted in", value: summary.consent.weekly_opt_in, tone: "good" },
                  { label: "Opted out", value: summary.consent.weekly_opt_out, tone: "bad" },
                ]}
              />
            </Panel>
          </div>

          <Panel title="Recent interactions" icon={ChatIcon} bodyClassName="">
            {summary.recent_interactions.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-ink-3">No activity yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {summary.recent_interactions.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                    <Badge tone="wheat">{r.service_label}</Badge>
                    <span className="min-w-0 flex-1 text-ink-2">{r.description}</span>
                    <code className="text-xs text-ink-3">{r.farmer_ref}</code>
                    <time className="text-xs text-ink-3" dateTime={r.created_at}>
                      {new Date(r.created_at).toLocaleString()}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}

/** Horizontal single-series bars: one hue, value printed at the end, so no legend is needed. */
function UsageBars({ items }: { items: { key: string; label: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (items.length === 0) return <p className="text-sm text-ink-3">No usage recorded yet.</p>;
  return (
    <ul className="space-y-3.5">
      {items.map((i) => (
        <li key={i.key} title={`${i.label}: ${i.value}`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-ink-2">{i.label}</span>
            <span className="font-semibold tabular-nums text-ink">{i.value}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-brand-50">
            <div
              className="h-2 rounded-full bg-brand-500 transition-[width] duration-500"
              style={{ width: `${(i.value / max) * 100}%`, minWidth: i.value > 0 ? 6 : 0 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function QuotaMeter({ usage }: { usage: MessageUsage }) {
  const limit = Math.max(1, usage.whatsapp_free_limit);
  const pct = Math.min(100, (usage.whatsapp_sent / limit) * 100);
  const status =
    pct >= 100
      ? { label: "Free limit reached", tone: "bad" as const, bar: "bg-negative" }
      : pct >= 75
        ? { label: "Nearing free limit", tone: "wheat" as const, bar: "bg-wheat-500" }
        : { label: "Within free limit", tone: "good" as const, bar: "bg-brand-500" };
  const channels = Object.entries(usage.sent_by_channel);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="font-display text-3xl font-semibold tabular-nums text-brand-950">
          {usage.whatsapp_sent.toLocaleString()}
          <span className="ml-1.5 font-sans text-base font-normal text-ink-3">/ {usage.whatsapp_free_limit.toLocaleString()}</span>
        </p>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>
      <div
        className="mt-3 h-3 rounded-full bg-canvas"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={usage.whatsapp_free_limit}
        aria-valuenow={usage.whatsapp_sent}
        aria-label="WhatsApp messages sent this month"
      >
        <div className={`h-3 rounded-full ${status.bar} transition-[width] duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-sm text-ink-2">
        {usage.whatsapp_free_remaining.toLocaleString()} free messages left in {usage.month}. Every outbound message is billed after that.
      </p>
      {channels.length > 0 && (
        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
          {channels.map(([channel, count]) => (
            <div key={channel} className="rounded-xl bg-soil px-3 py-2.5">
              <dt className="text-xs capitalize text-ink-3">{channel}</dt>
              <dd className="mt-0.5 font-semibold tabular-nums">{count.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function FeedbackSplit({ helpful, notHelpful }: { helpful: number; notHelpful: number }) {
  const total = helpful + notHelpful;
  if (total === 0) return <p className="text-sm text-ink-3">No feedback yet.</p>;
  const helpfulPct = Math.round((helpful / total) * 100);
  return (
    <div>
      <div className="flex items-baseline gap-2">
        <p className="font-display text-3xl font-semibold tabular-nums text-brand-950">{helpfulPct}%</p>
        <p className="text-sm text-ink-2">found answers helpful ({total} responses)</p>
      </div>
      <div className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden>
        {helpful > 0 && <div className="rounded-l-full bg-brand-500" style={{ width: `${(helpful / total) * 100}%` }} title={`Helpful: ${helpful}`} />}
        {notHelpful > 0 && (
          <div className="rounded-r-full bg-negative" style={{ width: `${(notHelpful / total) * 100}%` }} title={`Not helpful: ${notHelpful}`} />
        )}
      </div>
      <div className="mt-2 flex justify-between text-sm">
        <span className="flex items-center gap-1.5 text-ink-2">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Helpful <b className="tabular-nums text-ink">{helpful}</b>
        </span>
        <span className="flex items-center gap-1.5 text-ink-2">
          <span className="h-2.5 w-2.5 rounded-full bg-negative" /> Not helpful <b className="tabular-nums text-ink">{notHelpful}</b>
        </span>
      </div>
    </div>
  );
}

function ConsentGroup({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: number; tone: "good" | "bad" | "neutral" }[];
}) {
  return (
    <div className="mb-5 last:mb-0">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-3">{title}</h3>
      <dl className="mt-2 grid grid-cols-3 gap-2">
        {rows.map((r) => (
          <div key={r.label} className="rounded-xl bg-soil px-3 py-2.5">
            <dt>
              <Badge tone={r.tone}>{r.label}</Badge>
            </dt>
            <dd className="font-display mt-1.5 text-2xl font-semibold tabular-nums text-brand-950">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
