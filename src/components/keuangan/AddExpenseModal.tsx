"use client";

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, AlertTriangle } from "lucide-react";
import { formatCurrency, formatRupiahInput } from "@/lib/format";
import type { Budget, BudgetCategory, BudgetParty, PartyBudget } from "@/types/wedding";

const categoryOptions = [
  { value: "gedung", label: "Gedung" },
  { value: "katering", label: "Katering" },
  { value: "dekorasi", label: "Dekorasi" },
  { value: "dokumentasi", label: "Dokumentasi" },
  { value: "busana", label: "Busana" },
  { value: "mua", label: "Makeup & Hairdo" },
  { value: "mahar", label: "Mahar" },
  { value: "seserahan", label: "Seserahan" },
  { value: "undangan", label: "Undangan" },
  { value: "souvenir", label: "Souvenir" },
  { value: "mc_hiburan", label: "MC & Hiburan" },
  { value: "transportasi", label: "Transportasi" },
  { value: "akomodasi", label: "Akomodasi" },
  { value: "lainnya", label: "Lainnya" },
];

const partyOptions = [
  { value: "cpr", label: "Keluarga CPP" },
  { value: "cpw", label: "Keluarga CPW" },
  { value: "bersama", label: "Bersama" },
];

const partyLabel: Record<BudgetParty, string> = {
  cpr: "CPP",
  cpw: "CPW",
  bersama: "Bersama",
};

interface AddExpenseModalProps {
  onAdd: (budget: Budget) => void;
  partyBudgets: PartyBudget[];
  budgets: Budget[];
}

export function AddExpenseModal({
  onAdd,
  partyBudgets,
  budgets,
}: AddExpenseModalProps) {
  const [open, setOpen] = useState(false);
  const [item, setItem] = useState("");
  const [nominal, setNominal] = useState("");
  const [kategori, setKategori] = useState<BudgetCategory>("lainnya");
  const [dibayarOleh, setDibayarOleh] = useState<BudgetParty>("bersama");

  const amount = useMemo(
    () => parseInt(nominal.replace(/\D/g, ""), 10) || 0,
    [nominal]
  );

  const partyBudget = useMemo(
    () => partyBudgets.find((pb) => pb.party === dibayarOleh),
    [partyBudgets, dibayarOleh]
  );

  const partyPlanned = useMemo(
    () =>
      budgets
        .filter((b) => b.party === dibayarOleh)
        .reduce((sum, b) => sum + b.estimatedCost, 0),
    [budgets, dibayarOleh]
  );

  const projectedTotal = partyPlanned + amount;
  const isExceeded =
    partyBudget && partyBudget.allocatedAmount > 0
      ? projectedTotal > partyBudget.allocatedAmount
      : false;
  const isNearLimit =
    partyBudget && partyBudget.allocatedAmount > 0
      ? projectedTotal >= partyBudget.allocatedAmount * 0.8 &&
        projectedTotal <= partyBudget.allocatedAmount
      : false;

  const resetForm = () => {
    setItem("");
    setNominal("");
    setKategori("lainnya");
    setDibayarOleh("bersama");
  };

  const handleSubmit = () => {
    if (!item.trim() || amount <= 0) return;
    if (isExceeded) return;

    const newBudget: Budget = {
      id: `bgt-${Date.now()}`,
      category: kategori,
      item: item.trim(),
      estimatedCost: amount,
      actualCost: 0,
      paidAmount: 0,
      party: dibayarOleh,
      status: "unpaid",
      notes: "",
      dueDate: "",
      vendor: "",
      payments: [],
    };

    onAdd(newBudget);
    resetForm();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="gap-2">
            <Plus className="size-4" />
            Rencana Pengeluaran
          </Button>
        }
      />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Buat Rencana Pengeluaran</DialogTitle>
          <DialogDescription>
            Rencanakan pengeluaran untuk persiapan pernikahan. Konfirmasi
            pembayaran setelah dana direalisasikan.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Nama Pengeluaran
            </label>
            <Input
              placeholder="Contoh: Dekorasi Pelaminan"
              value={item}
              onChange={(e) => setItem(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Estimasi Biaya
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-number">
                Rp
              </span>
              <Input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatRupiahInput(nominal)}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "");
                  setNominal(raw);
                }}
                className="pl-10 font-number"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Kategori
              </label>
              <Select
                value={kategori}
                onValueChange={(v) => setKategori(v as BudgetCategory)}
              >
                <SelectTrigger className="w-full">
                  {kategori ? (
                    <span>{categoryOptions.find((opt) => opt.value === kategori)?.label}</span>
                  ) : (
                    <SelectValue placeholder="Pilih kategori" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Dibayar Oleh
              </label>
              <Select
                value={dibayarOleh}
                onValueChange={(v) => setDibayarOleh(v as BudgetParty)}
              >
                <SelectTrigger className="w-full">
                  {dibayarOleh ? (
                    <span>{partyOptions.find((opt) => opt.value === dibayarOleh)?.label}</span>
                  ) : (
                    <SelectValue placeholder="Pilih pihak" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {partyOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {isExceeded && partyBudget && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900/50 dark:bg-red-950/20">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-500" />
              <div>
                <p className="text-xs font-medium text-red-700 dark:text-red-300">
                  Anggaran {partyLabel[dibayarOleh]} tidak mencukupi
                </p>
                <p className="mt-0.5 text-[11px] text-red-600 dark:text-red-400">
                  Alokasi {formatCurrency(partyBudget.allocatedAmount)} akan
                  terlampaui (total rencana: {formatCurrency(projectedTotal)}).
                  Silakan update anggaran {partyLabel[dibayarOleh]} terlebih
                  dahulu.
                </p>
              </div>
            </div>
          )}

          {isNearLimit && partyBudget && !isExceeded && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" />
              <div>
                <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                  Anggaran {partyLabel[dibayarOleh]} hampir penuh
                </p>
                <p className="mt-0.5 text-[11px] text-amber-600 dark:text-amber-400">
                  {formatCurrency(partyPlanned)} dari{" "}
                  {formatCurrency(partyBudget.allocatedAmount)} sudah
                  direncanakan. Sisa{" "}
                  {formatCurrency(partyBudget.allocatedAmount - partyPlanned)}.
                </p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button onClick={handleSubmit}>
            <Plus className="size-4" />
            Simpan Rencana
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
