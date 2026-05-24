"use client";

import { formatCurrency } from "@/lib/format";
import type { BudgetParty, PartyBudget, Budget } from "@/types/wedding";
import { Wallet, TrendingUp, PiggyBank } from "lucide-react";
import { motion } from "framer-motion";

const partyLabel: Record<BudgetParty, string> = {
  cpr: "CPP",
  cpw: "CPW",
  bersama: "Bersama",
};

const partyBarColor: Record<BudgetParty, string> = {
  cpr: "bg-primary",
  cpw: "bg-secondary",
  bersama: "bg-muted-foreground/60",
};

interface BudgetMetricsProps {
  totalAnggaran: number;
  totalTerpakai: number;
  sisaDana: number;
  partyBudgets: PartyBudget[];
  budgets: Budget[];
}

export function BudgetMetrics({
  totalAnggaran,
  totalTerpakai,
  sisaDana,
  partyBudgets,
  budgets,
}: BudgetMetricsProps) {
  const persentase =
    totalAnggaran > 0
      ? Math.min(Math.round((totalTerpakai / totalAnggaran) * 100), 100)
      : 0;
  const overBudget = persentase > 80;

  const metrics = [
    {
      label: "Total Anggaran",
      value: formatCurrency(totalAnggaran),
      icon: Wallet,
      color: "bg-primary",
      iconColor: "text-primary-foreground",
    },
    {
      label: "Terpakai",
      value: formatCurrency(totalTerpakai),
      icon: TrendingUp,
      color: overBudget ? "bg-[#BF1A1A]" : "bg-primary",
      iconColor: "text-primary-foreground",
    },
    {
      label: "Sisa Dana",
      value: formatCurrency(sisaDana),
      icon: PiggyBank,
      color: sisaDana < 0 ? "bg-[#BF1A1A]" : "bg-muted",
      iconColor:
        sisaDana < 0 ? "text-primary-foreground" : "text-muted-foreground",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {metrics.map((m, i) => {
        const Icon = m.icon;
        return (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group relative overflow-hidden rounded-xl border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  {m.label}
                </p>
                <p className="text-lg font-bold font-number tracking-tight">
                  {m.value}
                </p>
              </div>
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${m.color}`}
              >
                <Icon className={`size-4 ${m.iconColor}`} />
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Overall Progress */}
      <div className="col-span-full rounded-xl border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-md">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">
            Progress Anggaran
          </p>
          <span
            className={`text-xs font-bold font-number ${
              overBudget ? "text-[#BF1A1A]" : "text-primary"
            }`}
          >
            {persentase}%
          </span>
        </div>
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-premium ${
              overBudget ? "bg-[#BF1A1A]" : "bg-primary"
            }`}
            style={{ width: `${persentase}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {overBudget
            ? "Perhatian! Anggaran hampir habis"
            : "Anggaran masih terkendali"}
        </p>
      </div>

      {/* Per-Party Progress */}
      <div className="col-span-full rounded-xl border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-md">
        <h3 className="mb-3 text-xs font-semibold text-muted-foreground">
          Anggaran per Pihak
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {partyBudgets.map((pb) => {
            const used = budgets
              .filter((b) => b.party === pb.party)
              .reduce((sum, b) => sum + b.paidAmount, 0);
            const sisa = Math.max(pb.allocatedAmount - used, 0);
            const defisit = pb.allocatedAmount - used < 0;
            const pct =
              pb.allocatedAmount > 0
                ? Math.min(
                    Math.round((used / pb.allocatedAmount) * 100),
                    100
                  )
                : 0;
            const isExceeded = pct >= 100;
            const isNear = pct >= 80 && pct < 100;

            return (
              <div
                key={pb.party}
                className="rounded-lg border bg-muted/20 p-3 transition-all duration-200 hover:border-primary/20"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium">
                    {partyLabel[pb.party]}
                  </span>
                  <span
                    className={`text-[10px] font-bold font-number ${
                      isExceeded
                        ? "text-red-500"
                        : isNear
                          ? "text-amber-500"
                          : "text-muted-foreground"
                    }`}
                  >
                    {pct}%
                  </span>
                </div>
                <div className="relative mb-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-premium ${
                      isExceeded
                        ? "bg-red-500"
                        : isNear
                          ? "bg-amber-500"
                          : partyBarColor[pb.party]
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="space-y-1 text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Terpakai</span>
                    <span className="font-number text-muted-foreground">
                      {formatCurrency(used)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border/40 pt-1">
                    <span className="text-muted-foreground">Sisa</span>
                    <span
                      className={`font-bold font-number ${
                        defisit
                          ? "text-red-500"
                          : sisa < pb.allocatedAmount * 0.2
                            ? "text-amber-500"
                            : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {defisit ? "-" : ""}
                      {formatCurrency(defisit ? used - pb.allocatedAmount : sisa)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
