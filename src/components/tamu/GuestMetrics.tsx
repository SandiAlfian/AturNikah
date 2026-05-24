"use client";

import { motion } from "framer-motion";
import { Users, UserCheck, UserX, Clock, UserPlus, Pencil, LogIn } from "lucide-react";
import type { Guest } from "@/types/wedding";
import { formatNumber } from "@/lib/format";

interface GuestMetricsProps {
  guests: Guest[];
  maxQuota: number;
  onQuotaEdit?: () => void;
}

export function GuestMetrics({ guests, maxQuota, onQuotaEdit }: GuestMetricsProps) {
  const totalInvited = guests.length;
  const totalPax = guests.reduce((sum, g) => sum + g.totalGuests, 0);
  const confirmed = guests.filter((g) => g.rsvpStatus === "confirmed");
  const declined = guests.filter((g) => g.rsvpStatus === "declined");
  const pending = guests.filter((g) => g.rsvpStatus === "pending");
  const confirmedPax = confirmed.reduce((s, g) => s + g.totalGuests, 0);
  const declinedPax = declined.reduce((s, g) => s + g.totalGuests, 0);
  const pendingPax = pending.reduce((s, g) => s + g.totalGuests, 0);
  const checkedInCount = guests.filter((g) => g.hasCheckedIn).length;
  const quotaUsed = Math.min(Math.round((totalInvited / maxQuota) * 100), 100);
  const isQuotaNear = quotaUsed >= 80;
  const isQuotaExceeded = totalInvited > maxQuota;

  const metrics = [
    {
      label: "Total Undangan Disebar",
      value: formatNumber(totalInvited),
      sub: `Kuota maksimal ${formatNumber(maxQuota)}`,
      icon: Users,
      color: isQuotaExceeded ? "bg-red-500" : "bg-primary",
      iconColor: "text-primary-foreground",
      editable: true,
    },
    {
      label: "Estimasi Total Pax",
      value: formatNumber(totalPax),
      sub: `${formatNumber(confirmed.length)} undangan sudah konfirmasi`,
      icon: UserPlus,
      color: "bg-emerald-500",
      iconColor: "text-white",
    },
    {
      label: "Hadir",
      value: formatNumber(confirmed.length),
      sub: `${formatNumber(confirmedPax)} orang`,
      icon: UserCheck,
      color: "bg-emerald-100",
      iconColor: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Check-In Hari H",
      value: formatNumber(checkedInCount),
      sub: `${((checkedInCount / (confirmed.length || 1)) * 100).toFixed(0)}% dari konfirmasi hadir`,
      icon: LogIn,
      color: checkedInCount > 0 ? "bg-blue-500" : "bg-muted",
      iconColor: checkedInCount > 0 ? "text-white" : "text-muted-foreground",
    },
    {
      label: "Tidak Hadir",
      value: formatNumber(declined.length),
      sub: `${formatNumber(declinedPax)} orang`,
      icon: UserX,
      color: "bg-red-100",
      iconColor: "text-red-600 dark:text-red-400",
    },
    {
      label: "Menunggu",
      value: formatNumber(pending.length),
      sub: `${formatNumber(pendingPax)} orang`,
      icon: Clock,
      color: "bg-amber-100",
      iconColor: "text-amber-600 dark:text-amber-400",
    },
  ];

  const primaryMetrics = metrics.slice(0, 2);
  const secondaryMetrics = metrics.slice(2);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {primaryMetrics.map((m, i) => {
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
                  {m.editable ? (
                    <button
                      onClick={onQuotaEdit}
                      className="inline-flex items-center gap-1 rounded-md text-[10px] text-muted-foreground transition-colors hover:text-primary"
                    >
                      {m.sub}
                      <Pencil className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
                    </button>
                  ) : (
                    <p className="text-[10px] text-muted-foreground">{m.sub}</p>
                  )}
                </div>
                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${m.color} ${m.iconColor}`}
                >
                  <Icon className="size-4" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {secondaryMetrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (i + 2) * 0.05 }}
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
                  <p className="text-[10px] text-muted-foreground">{m.sub}</p>
                </div>
                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${m.color} ${m.iconColor}`}
                >
                  <Icon className="size-4" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="rounded-xl border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-md">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">
            Pemakaian Kuota Undangan
          </p>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold font-number ${
                isQuotaExceeded
                  ? "text-red-500"
                  : isQuotaNear
                    ? "text-amber-500"
                    : "text-primary"
              }`}
            >
              {totalInvited} / {maxQuota}
            </span>
            <button
              onClick={onQuotaEdit}
              className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
            >
              <Pencil className="size-3" />
            </button>
          </div>
        </div>
        <div className="mt-2 relative h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-premium ${
              isQuotaExceeded
                ? "bg-red-500"
                : isQuotaNear
                  ? "bg-amber-500"
                  : "bg-primary"
            }`}
            style={{ width: `${Math.min(quotaUsed, 100)}%` }}
          />
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">
          {isQuotaExceeded
            ? "Kuota terlampaui! Tambah kuota undangan."
            : isQuotaNear
              ? "Kuota hampir penuh, pertimbangkan menambah kuota."
              : `${maxQuota - totalInvited} slot undangan tersisa.`}
        </p>
      </div>
    </div>
  );
}