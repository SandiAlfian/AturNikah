"use client";

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatRupiahInput } from "@/lib/format";
import type { Budget, PartyBudget } from "@/types/wedding";
import { AlertTriangle } from "lucide-react";

interface ConfirmPaymentModalProps {
  budget: Budget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string, paidAmount: number) => void;
  partyBudgets: PartyBudget[];
}

export function ConfirmPaymentModal({
  budget,
  open,
  onOpenChange,
  onConfirm,
  partyBudgets,
}: ConfirmPaymentModalProps) {
  const [inputValue, setInputValue] = useState("");

  const remaining = useMemo(() => {
    if (!budget) return 0;
    return Math.max(budget.estimatedCost - budget.paidAmount, 0);
  }, [budget]);

  const amount = useMemo(
    () => parseInt(inputValue.replace(/\D/g, ""), 10) || 0,
    [inputValue]
  );

  const exceedsRemaining = amount > remaining;
  const isCompletePayment = remaining > 0 && amount >= remaining;

  const partyBudget = useMemo(() => {
    if (!budget) return null;
    return partyBudgets.find((pb) => pb.party === budget.party) ?? null;
  }, [partyBudgets, budget]);

  const exceedsPartyBudget =
    partyBudget && partyBudget.allocatedAmount > 0
      ? amount > partyBudget.allocatedAmount
      : false;

  const resetForm = () => setInputValue("");

  const handleConfirm = () => {
    if (!budget || amount <= 0 || exceedsRemaining) return;
    onConfirm(budget.id, amount);
    resetForm();
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  if (!budget) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Konfirmasi Pembayaran</DialogTitle>
          <DialogDescription>
            Catat realisasi pembayaran untuk rencana pengeluaran ini
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Item</span>
              <span className="font-medium">{budget.item}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Kategori</span>
              <span className="font-medium capitalize">
                {budget.category.replace(/_/g, " ")}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Estimasi</span>
              <span className="font-medium font-number">
                {formatCurrency(budget.estimatedCost)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sudah Dibayar</span>
              <span className="font-medium font-number">
                {formatCurrency(budget.paidAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm border-t pt-1.5 mt-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Sisa Pembayaran
              </span>
              <span className="text-sm font-bold font-number text-primary">
                {formatCurrency(remaining)}
              </span>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Jumlah Dibayar Sekarang
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-number">
                Rp
              </span>
              <Input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatRupiahInput(inputValue)}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "");
                  setInputValue(raw);
                }}
                className="pl-10 font-number"
                autoFocus
              />
            </div>
            {remaining > 0 && (
              <p className="mt-1 text-[11px] text-muted-foreground">
                Maksimal pembayaran: {formatCurrency(remaining)}
                {isCompletePayment && amount > 0 && (
                  <span className="ml-1 text-emerald-600 dark:text-emerald-400">
                    (lunas)
                  </span>
                )}
              </p>
            )}
          </div>

          {exceedsRemaining && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900/50 dark:bg-red-950/20">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-500" />
              <div>
                <p className="text-xs font-medium text-red-700 dark:text-red-300">
                  Melebihi sisa pembayaran
                </p>
                <p className="mt-0.5 text-[11px] text-red-600 dark:text-red-400">
                  Jumlah dibayar melebihi sisa yang harus dibayar (
                  {formatCurrency(remaining)}). Kurangi nominal pembayaran.
                </p>
              </div>
            </div>
          )}

          {exceedsPartyBudget && partyBudget && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900/50 dark:bg-red-950/20">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-500" />
              <div>
                <p className="text-xs font-medium text-red-700 dark:text-red-300">
                  Melebihi alokasi anggaran pihak terkait
                </p>
                <p className="mt-0.5 text-[11px] text-red-600 dark:text-red-400">
                  Pembayaran ini akan melampaui alokasi anggaran pihak terkait.
                  Silakan update anggaran terlebih dahulu.
                </p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={amount <= 0 || exceedsRemaining || exceedsPartyBudget}
          >
            {isCompletePayment ? "Konfirmasi Lunas" : "Konfirmasi Pembayaran"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
