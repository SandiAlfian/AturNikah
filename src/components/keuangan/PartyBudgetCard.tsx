"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatRupiahInput } from "@/lib/format";
import type { BudgetParty, PartyBudget } from "@/types/wedding";
import { Wallet, Pencil, Save, X, PiggyBank, Users } from "lucide-react";

const partyInfo: Record<
  BudgetParty,
  { label: string; desc: string; icon: typeof Wallet }
> = {
  cpr: { label: "CPP (Calon Pengantin Pria)", desc: "Anggaran dari pihak pria", icon: Users },
  cpw: { label: "CPW (Calon Pengantin Wanita)", desc: "Anggaran dari pihak wanita", icon: Users },
  bersama: { label: "Bersama", desc: "Anggaran gabungan kedua pihak", icon: PiggyBank },
};

interface PartyBudgetCardProps {
  partyBudgets: PartyBudget[];
  onSetPartyBudget: (party: BudgetParty, amount: number) => void;
}

export function PartyBudgetCard({
  partyBudgets,
  onSetPartyBudget,
}: PartyBudgetCardProps) {
  const totalAnggaran = partyBudgets.reduce(
    (sum, pb) => sum + pb.allocatedAmount,
    0
  );

  return (
    <div className="rounded-xl border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-md">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <Wallet className="size-4 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Rencana Anggaran per Pihak</h3>
            <p className="text-xs text-muted-foreground">
              Alokasi anggaran masing-masing pihak
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total Anggaran</p>
          <p className="text-lg font-bold font-number tracking-tight text-primary">
            {formatCurrency(totalAnggaran)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {partyBudgets.map((pb) => (
          <PartyBudgetInput
            key={pb.party}
            party={pb.party}
            allocatedAmount={pb.allocatedAmount}
            onSave={(amount) => onSetPartyBudget(pb.party, amount)}
          />
        ))}
      </div>
    </div>
  );
}

function PartyBudgetInput({
  party,
  allocatedAmount,
  onSave,
}: {
  party: BudgetParty;
  allocatedAmount: number;
  onSave: (amount: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(allocatedAmount.toString());

  const info = partyInfo[party];
  const Icon = info.icon;

  const handleSave = () => {
    const amount = parseInt(value.replace(/\D/g, ""), 10);
    if (!isNaN(amount) && amount >= 0) {
      onSave(amount);
    }
    setEditing(false);
  };

  const handleCancel = () => {
    setValue(allocatedAmount.toString());
    setEditing(false);
  };

  return (
    <div className="rounded-lg border bg-muted/30 p-3 transition-all duration-200 hover:border-primary/20">
      <div className="mb-2 flex items-center gap-2">
        <div className="flex size-7 items-center justify-center rounded-md bg-primary/10">
          <Icon className="size-3.5 text-primary" />
        </div>
        <span className="text-xs font-medium">{info.label}</span>
      </div>

      {editing ? (
        <div className="space-y-2">
          <div className="relative">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-number">
              Rp
            </span>
            <Input
              type="text"
              inputMode="numeric"
              value={formatRupiahInput(value)}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, "");
                setValue(raw);
              }}
              className="h-8 pl-8 pr-2 text-xs font-number"
              autoFocus
            />
          </div>
          <div className="flex gap-1.5">
            <Button
              size="sm"
              className="h-7 flex-1 gap-1 text-xs active:scale-96"
              onClick={handleSave}
            >
              <Save className="size-3" />
              Simpan
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-7 gap-1 text-xs active:scale-96"
              onClick={handleCancel}
            >
              <X className="size-3" />
              Batal
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold font-number tracking-tight">
            {formatCurrency(allocatedAmount)}
          </p>
          <button
            onClick={() => setEditing(true)}
            className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
            aria-label={`Edit ${info.label}`}
          >
            <Pencil className="size-3" />
          </button>
        </div>
      )}
    </div>
  );
}
