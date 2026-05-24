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
import type { Budget } from "@/types/wedding";
import { AlertTriangle } from "lucide-react";

interface EditPaymentModalProps {
  budget: Budget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, totalPaid: number) => void;
}

export function EditPaymentModal({
  budget,
  open,
  onOpenChange,
  onSave,
}: EditPaymentModalProps) {
  const [inputValue, setInputValue] = useState("");

  const amount = useMemo(
    () => parseInt(inputValue.replace(/\D/g, ""), 10) || 0,
    [inputValue]
  );

  const exceedsEstimated = budget ? amount > budget.estimatedCost : false;

  const handleSave = () => {
    if (!budget || amount <= 0) return;
    onSave(budget.id, amount);
    onOpenChange(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (open && budget) {
      setInputValue(budget.paidAmount.toString());
    }
    onOpenChange(open);
  };

  if (!budget) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Pembayaran</DialogTitle>
          <DialogDescription>
            Sesuaikan total pembayaran untuk {budget.item}
          </DialogDescription>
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
              <span className="text-muted-foreground">Saat Ini</span>
              <span className="font-medium font-number">
                {formatCurrency(budget.paidAmount)}
              </span>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Total Pembayaran Baru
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
          </div>

          {exceedsEstimated && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" />
              <div>
                <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                  Melebihi estimasi
                </p>
                <p className="mt-0.5 text-[11px] text-amber-600 dark:text-amber-400">
                  Total pembayaran melebihi estimasi biaya (
                  {formatCurrency(budget.estimatedCost)}).
                </p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleSave} disabled={amount <= 0}>
            Simpan Perubahan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
