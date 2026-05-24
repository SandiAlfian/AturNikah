"use client";

import { formatCurrency } from "@/lib/format";
import type { BudgetParty } from "@/types/wedding";

interface SplitBillData {
  party: BudgetParty;
  total: number;
}

const partyLabel: Record<BudgetParty, string> = {
  cpr: "Keluarga CPP",
  cpw: "Keluarga CPW",
  bersama: "Bersama",
};

const partyColor: Record<BudgetParty, string> = {
  cpr: "bg-primary",
  cpw: "bg-secondary",
  bersama: "bg-muted-foreground",
};

const partyBarColor: Record<BudgetParty, string> = {
  cpr: "bg-primary",
  cpw: "bg-secondary",
  bersama: "bg-muted-foreground/60",
};

interface SplitBillCardProps {
  data: SplitBillData[];
}

export function SplitBillCard({ data }: SplitBillCardProps) {
  const total = data.reduce((sum, d) => sum + d.total, 0);

  return (
    <div className="rounded-xl border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-md">
      <h3 className="mb-4 text-sm font-semibold">Porsi Pembayaran</h3>

      <div className="mb-4 flex h-3 w-full overflow-hidden rounded-full bg-muted">
        {data.map((d) => {
          const width = total > 0 ? (d.total / total) * 100 : 0;
          if (width === 0) return null;
          return (
            <div
              key={d.party}
              className={partyBarColor[d.party]}
              style={{ width: `${width}%` }}
              title={`${partyLabel[d.party]}: ${formatCurrency(d.total)}`}
            />
          );
        })}
      </div>

      <div className="space-y-2">
        {data.map((d) => {
          const pct = total > 0 ? ((d.total / total) * 100).toFixed(1) : "0";
          return (
            <div
              key={d.party}
              className="flex items-center justify-between text-sm"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`size-2.5 shrink-0 rounded-full ${partyColor[d.party]}`}
                />
                <span className="text-muted-foreground">
                  {partyLabel[d.party]}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-number text-xs text-muted-foreground">
                  {pct}%
                </span>
                <span className="font-number text-xs font-medium">
                  {formatCurrency(d.total)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
