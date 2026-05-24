"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Budget } from "@/types/wedding";
import { CheckCircle, Clock } from "lucide-react";

interface PaymentHistoryModalProps {
  budget: Budget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PaymentHistoryModal({
  budget,
  open,
  onOpenChange,
}: PaymentHistoryModalProps) {
  if (!budget) return null;

  const payments = budget.payments ?? [];
  const remaining = Math.max(budget.estimatedCost - budget.paidAmount, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Riwayat Pembayaran</DialogTitle>
          <DialogDescription>{budget.item}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Estimasi</span>
              <span className="font-medium font-number">
                {formatCurrency(budget.estimatedCost)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Terbayar</span>
              <span className="font-medium font-number text-emerald-600 dark:text-emerald-400">
                {formatCurrency(budget.paidAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm border-t pt-1.5 mt-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Sisa
              </span>
              <span
                className={`text-sm font-bold font-number ${
                  remaining === 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-foreground"
                }`}
              >
                {remaining === 0 ? "Lunas" : formatCurrency(remaining)}
              </span>
            </div>
          </div>

          {payments.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <Clock className="size-8 text-muted-foreground/40" />
              <p className="text-xs text-muted-foreground">
                Belum ada riwayat pembayaran
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                {payments.length} kali pembayaran
              </p>
              {[...payments].reverse().map((payment, idx) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between rounded-lg border bg-card p-3 transition-all duration-200 hover:border-primary/20"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                      <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {formatCurrency(payment.amount)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Pembayaran #{payments.length - idx}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDate(payment.date)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
