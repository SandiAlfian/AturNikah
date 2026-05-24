"use client";

import { formatCurrency } from "@/lib/format";
import type { Budget, BudgetParty } from "@/types/wedding";
import { Trash2, CheckCircle, History, Banknote, Pencil } from "lucide-react";

const partyBadge: Record<BudgetParty, { label: string; className: string }> = {
  cpr: {
    label: "CPP",
    className: "bg-primary/10 text-primary",
  },
  cpw: {
    label: "CPW",
    className: "bg-secondary text-secondary-foreground",
  },
  bersama: {
    label: "Bersama",
    className: "bg-muted text-muted-foreground",
  },
};

const categoryLabels: Record<string, string> = {
  gedung: "Gedung",
  katering: "Katering",
  dekorasi: "Dekorasi",
  dokumentasi: "Dokumentasi",
  busana: "Busana",
  mua: "MUA",
  mahar: "Mahar",
  seserahan: "Seserahan",
  undangan: "Undangan",
  souvenir: "Souvenir",
  mc_hiburan: "MC & Hiburan",
  transportasi: "Transportasi",
  akomodasi: "Akomodasi",
  lainnya: "Lainnya",
};

const statusBadge: Record<
  string,
  { label: string; className: string }
> = {
  unpaid: {
    label: "Belum Dibayar",
    className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  },
  paid: {
    label: "Lunas",
    className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  partial: {
    label: "Angsuran",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
};

interface ExpenseTableProps {
  budgets: Budget[];
  onRemove: (id: string) => void;
  onPay: (budget: Budget) => void;
  onHistory: (budget: Budget) => void;
  onEdit: (budget: Budget) => void;
}

export function ExpenseTable({
  budgets,
  onRemove,
  onPay,
  onHistory,
  onEdit,
}: ExpenseTableProps) {
  if (budgets.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Belum ada rencana pengeluaran. Klik &quot;Rencana Pengeluaran&quot; untuk memulai.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                Pengeluaran
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                Kategori
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                Estimasi
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                Dibayar Oleh
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                Status
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                Pembayaran
              </th>
              <th className="w-16 px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {budgets.map((b) => {
              const party = partyBadge[b.party];
              const status = statusBadge[b.status];
              return (
                <tr
                  key={b.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium">{b.item}</p>
                    {b.paidAmount > 0 && (
                      <p className="text-[11px] text-muted-foreground font-number mt-0.5">
                        Terbayar: {formatCurrency(b.paidAmount)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-muted-foreground">
                      {categoryLabels[b.category] || b.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-number font-medium">
                    {formatCurrency(b.estimatedCost)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium ${party.className}`}
                    >
                      {party.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {b.status === "paid" ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle className="size-3" />
                        Selesai
                      </span>
                    ) : (
                      <button
                        onClick={() => onPay(b)}
                        className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium text-primary transition-all duration-200 hover:bg-primary/10 active:scale-96"
                        aria-label="Konfirmasi pembayaran"
                      >
                        <Banknote className="size-3" />
                        Bayar
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => onEdit(b)}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                        aria-label="Edit pembayaran"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      {(b.payments?.length ?? 0) > 0 && (
                        <button
                          onClick={() => onHistory(b)}
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                          aria-label="Riwayat pembayaran"
                        >
                          <History className="size-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => onRemove(b.id)}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/20"
                        aria-label="Hapus"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
