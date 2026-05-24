"use client";

import { useWeddingStore } from "@/store/useWeddingStore";
import { formatCurrency, formatDate } from "@/lib/format";
import { LayoutDashboard, Wallet, Users, Calendar } from "lucide-react";

export default function Home() {
  const { budgets, guests, timelineTasks } = useWeddingStore();

  const totalEstimasi = budgets.reduce((sum, b) => sum + b.estimatedCost, 0);
  const totalTerbayar = budgets.reduce((sum, b) => sum + b.paidAmount, 0);
  const tamuKonfirmasi = guests.filter(
    (g) => g.rsvpStatus === "confirmed"
  ).length;
  const tugasSelesai = timelineTasks.filter((t) => t.completed).length;

  const stats = [
    {
      label: "Total Estimasi",
      value: formatCurrency(totalEstimasi),
      icon: Wallet,
      accent: true,
    },
    {
      label: "Total Terbayar",
      value: formatCurrency(totalTerbayar),
      icon: Wallet,
      accent: false,
    },
    {
      label: "Tamu Konfirmasi",
      value: `${tamuKonfirmasi} dari ${guests.length}`,
      icon: Users,
      accent: false,
    },
    {
      label: "Tugas Selesai",
      value: `${tugasSelesai} dari ${timelineTasks.length}`,
      icon: Calendar,
      accent: false,
    },
  ];

  const tugasMendatang = timelineTasks
    .filter((t) => !t.completed)
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Ringkasan persiapan pernikahan Anda
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="group relative overflow-hidden rounded-lg border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="text-lg font-bold font-number tracking-tight">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                    stat.accent ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <Icon
                    className={`size-4 ${
                      stat.accent
                        ? "text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upcoming Tasks */}
      <div className="rounded-lg border bg-card">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <Calendar className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Tugas Mendatang</h2>
        </div>
        <div className="divide-y">
          {tugasMendatang.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              Semua tugas selesai!
            </p>
          ) : (
            tugasMendatang.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
              >
                <div
                  className={`flex size-2 shrink-0 rounded-full ${
                    task.priority === "urgent"
                      ? "bg-red-500"
                      : task.priority === "high"
                        ? "bg-amber-500"
                        : "bg-muted-foreground"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{task.title}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {task.description}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  {formatDate(task.dueDate)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
