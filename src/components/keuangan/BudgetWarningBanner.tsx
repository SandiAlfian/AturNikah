"use client";

import { AlertTriangle, ArrowUpCircle } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import type { BudgetParty, Budget } from "@/types/wedding";
import { motion, AnimatePresence } from "framer-motion";

interface PartyUsage {
  party: BudgetParty;
  label: string;
  allocated: number;
  used: number;
  percentage: number;
}

const partyLabel: Record<BudgetParty, string> = {
  cpr: "CPP",
  cpw: "CPW",
  bersama: "Bersama",
};

interface BudgetWarningBannerProps {
  partyBudgets: { party: BudgetParty; allocatedAmount: number }[];
  budgets: Budget[];
  onUpdatePartyBudget?: (party: BudgetParty) => void;
}

export function BudgetWarningBanner({
  partyBudgets,
  budgets,
  onUpdatePartyBudget,
}: BudgetWarningBannerProps) {
  const usage: PartyUsage[] = partyBudgets.map((pb) => {
    const used = budgets
      .filter((b) => b.party === pb.party)
      .reduce((sum, b) => sum + b.paidAmount, 0);
    return {
      party: pb.party,
      label: partyLabel[pb.party],
      allocated: pb.allocatedAmount,
      used,
      percentage:
        pb.allocatedAmount > 0
          ? Math.round((used / pb.allocatedAmount) * 100)
          : 0,
    };
  });

  const exceeded = usage.filter(
    (u) => u.allocated > 0 && u.percentage >= 100
  );
  const nearLimit = usage.filter(
    (u) => u.allocated > 0 && u.percentage >= 80 && u.percentage < 100
  );

  if (exceeded.length === 0 && nearLimit.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        {exceeded.map((u) => (
          <motion.div
            key={`exceeded-${u.party}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-900/50 dark:bg-red-950/20"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
              <AlertTriangle className="size-4 text-red-600 dark:text-red-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-red-800 dark:text-red-300">
                Anggaran {u.label} telah habis
              </p>
              <p className="mt-0.5 text-xs text-red-600 dark:text-red-400">
                Alokasi {formatCurrency(u.allocated)} telah terpakai seluruhnya (
                {formatCurrency(u.used)}). Silakan tambah alokasi anggaran{" "}
                {u.label} agar pencatatan tetap akurat.
              </p>
            </div>
            {onUpdatePartyBudget && (
              <button
                onClick={() => onUpdatePartyBudget(u.party)}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition-all duration-200 hover:bg-red-50 active:scale-96 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/30"
              >
                <ArrowUpCircle className="size-3.5" />
                Update Anggaran
              </button>
            )}
          </motion.div>
        ))}

        {nearLimit.map((u) => (
          <motion.div
            key={`near-${u.party}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/20"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                Anggaran {u.label} hampir habis
              </p>
              <p className="mt-0.5 text-xs text-amber-600 dark:text-amber-400">
                {u.percentage}% telah terpakai ({formatCurrency(u.used)} dari{" "}
                {formatCurrency(u.allocated)}). Pertimbangkan menambah alokasi.
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </AnimatePresence>
  );
}
