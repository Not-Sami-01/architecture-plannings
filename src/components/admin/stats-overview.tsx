"use client";

import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";

import { APP, ROUTES } from "@/config/constants";
import { formatMoney } from "@/lib/format";
import { useSettings } from "@/hooks/settings/use-settings";
import { useAdminStats } from "@/hooks/admin/use-admin-stats";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Dashboard overview (plan 3 P7): revenue KPIs, status funnel, pending
 * attention items and the ten most recent orders — one live query.
 */

type Revenue = import("@/lib/admin-stats").AdminStats["revenue"];
type RevenueField = keyof Revenue["byCurrency"][string];

/**
 * Money is grouped per currency (orders snapshot their own); show every
 * involved code, site currency first, e.g. "PKR 50,000 · USD 145".
 */
function formatRevenue(revenue: Revenue, field: RevenueField, siteCurrency: string): string {
  const entries = Object.entries(revenue.byCurrency);
  if (entries.length === 0) return formatMoney(0, siteCurrency);
  entries.sort(([a], [b]) =>
    a === siteCurrency ? -1 : b === siteCurrency ? 1 : a.localeCompare(b)
  );
  return entries
    .map(([currency, totals]) => formatMoney(totals[field], currency))
    .join(" · ");
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-2xl font-medium tabular-nums">{value}</span>
      </CardContent>
    </Card>
  );
}

export function StatsOverview() {
  const { data: stats, loadings, query } = useAdminStats();
  const { data: settings } = useSettings();
  const currency = settings?.currency ?? APP.currency;

  if (loadings.loading) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">Stats couldn&apos;t load.</span>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const funnel = [
    { status: "SUBMITTED", count: stats.needsAttention.submitted, label: "Submitted" },
    { status: "AWAITING_ADVANCE", count: stats.needsAttention.awaitingAdvance, label: "Awaiting advance" },
    { status: "IN_DESIGN", count: stats.needsAttention.inDesign, label: "In design" },
    { status: "DRAFT_DELIVERED", count: stats.needsAttention.draftDelivered, label: "Draft delivered" },
    { status: "AWAITING_FINAL_PAYMENT", count: stats.needsAttention.awaitingFinalPayment, label: "Awaiting final" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total revenue (paid)"
          value={formatRevenue(stats.revenue, "totalPaid", currency)}
        />
        <KpiCard
          label="Revenue this month"
          value={formatRevenue(stats.revenue, "thisMonthPaid", currency)}
        />
        <KpiCard
          label="Advance payments received"
          value={formatRevenue(stats.revenue, "advancePaid", currency)}
        />
        <KpiCard
          label="Extra revision charges"
          value={formatRevenue(stats.revenue, "extraRevisionPaid", currency)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Status funnel</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {funnel.map((step) => (
            <Link
              key={step.status}
              href={`${ROUTES.admin.orders}?status=${step.status}`}
              className="flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
            >
              <span className="flex flex-col">
                <span className="text-lg font-medium tabular-nums">{step.count}</span>
                <span className="text-xs text-muted-foreground">{step.label}</span>
              </span>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
