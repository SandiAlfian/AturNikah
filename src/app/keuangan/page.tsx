"use client";

import { useState } from "react";
import { useWeddingStore } from "@/store/useWeddingStore";
import { BudgetMetrics } from "@/components/keuangan/BudgetMetrics";
import { PartyBudgetCard } from "@/components/keuangan/PartyBudgetCard";
import { BudgetWarningBanner } from "@/components/keuangan/BudgetWarningBanner";
import { SplitBillCard } from "@/components/keuangan/SplitBillCard";
import { AddExpenseModal } from "@/components/keuangan/AddExpenseModal";
import { ExpenseTable } from "@/components/keuangan/ExpenseTable";
import { ConfirmPaymentModal } from "@/components/keuangan/ConfirmPaymentModal";
import { PaymentHistoryModal } from "@/components/keuangan/PaymentHistoryModal";
import { EditPaymentModal } from "@/components/keuangan/EditPaymentModal";
import type { Budget } from "@/types/wedding";

export default function KeuanganPage() {
  const {
    partyBudgets,
    budgets,
    addBudget,
    removeBudget,
    updateBudget,
    setPartyBudget,
  } = useWeddingStore();

  const [payBudget, setPayBudget] = useState<Budget | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [historyBudget, setHistoryBudget] = useState<Budget | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [editBudget, setEditBudget] = useState<Budget | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const totalAnggaran = partyBudgets.reduce(
    (sum, pb) => sum + pb.allocatedAmount,
    0
  );
  const totalTerpakai = budgets.reduce((sum, b) => sum + b.paidAmount, 0);
  const sisaDana = totalAnggaran - totalTerpakai;

  const splitData = (["cpr", "cpw", "bersama"] as const).map((party) => ({
    party,
    total: budgets
      .filter((b) => b.party === party)
      .reduce((sum, b) => sum + b.paidAmount, 0),
  }));

  const handlePay = (budget: Budget) => {
    setPayBudget(budget);
    setPayOpen(true);
  };

  const handleHistory = (budget: Budget) => {
    setHistoryBudget(budget);
    setHistoryOpen(true);
  };

  const handleEdit = (budget: Budget) => {
    setEditBudget(budget);
    setEditOpen(true);
  };

  const handleEditSave = (id: string, totalPaid: number) => {
    const item = budgets.find((b) => b.id === id);
    if (!item) return;

    const newStatus =
      totalPaid >= item.estimatedCost ? "paid" : totalPaid > 0 ? "partial" : "unpaid";
    const correction = {
      id: `pay-${Date.now()}`,
      amount: totalPaid - item.paidAmount,
      date: new Date().toISOString().split("T")[0],
    };

    updateBudget(id, {
      paidAmount: totalPaid,
      actualCost: totalPaid,
      status: newStatus,
      payments: [...(item.payments ?? []), correction],
    });
    setEditOpen(false);
    setEditBudget(null);
  };

  const handleConfirmPayment = (id: string, paidAmount: number) => {
    const item = budgets.find((b) => b.id === id);
    if (!item) return;

    const totalPaid = item.paidAmount + paidAmount;
    const newStatus =
      totalPaid >= item.estimatedCost ? "paid" : "partial";

    const newPayment = {
      id: `pay-${Date.now()}`,
      amount: paidAmount,
      date: new Date().toISOString().split("T")[0],
    };

    updateBudget(id, {
      paidAmount: totalPaid,
      actualCost: totalPaid,
      status: newStatus,
      payments: [...(item.payments ?? []), newPayment],
    });
    setPayOpen(false);
    setPayBudget(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Keuangan</h1>
          <p className="text-sm text-muted-foreground">
            Kelola anggaran dan catat pengeluaran pernikahan
          </p>
        </div>
        <AddExpenseModal
          onAdd={addBudget}
          partyBudgets={partyBudgets}
          budgets={budgets}
        />
      </div>

      <BudgetWarningBanner
        partyBudgets={partyBudgets}
        budgets={budgets}
      />

      <PartyBudgetCard
        partyBudgets={partyBudgets}
        onSetPartyBudget={setPartyBudget}
      />

      <BudgetMetrics
        totalAnggaran={totalAnggaran}
        totalTerpakai={totalTerpakai}
        sisaDana={sisaDana}
        partyBudgets={partyBudgets}
        budgets={budgets}
      />

      <SplitBillCard data={splitData} />

      <div>
        <h2 className="mb-3 text-sm font-semibold">Rencana Pengeluaran</h2>
        <ExpenseTable
          budgets={budgets}
          onRemove={removeBudget}
          onPay={handlePay}
          onHistory={handleHistory}
          onEdit={handleEdit}
        />
      </div>

      <ConfirmPaymentModal
        budget={payBudget}
        open={payOpen}
        onOpenChange={setPayOpen}
        onConfirm={handleConfirmPayment}
        partyBudgets={partyBudgets}
      />

      <PaymentHistoryModal
        budget={historyBudget}
        open={historyOpen}
        onOpenChange={setHistoryOpen}
      />

      <EditPaymentModal
        budget={editBudget}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={handleEditSave}
      />
    </div>
  );
}
