"use client";

import { useState } from "react";
import type { Guest, RsvpStatus, GuestCategory } from "@/types/wedding";
import { Trash2, Search, Filter, ChevronDown, Check, Plus, QrCode, Gift, BookOpen, MessageCircle } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

const categoryConfig: Record<GuestCategory, { label: string; className: string }> = {
  undangan_vip: {
    label: "VIP",
    className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
  keluarga_inti: {
    label: "Keluarga Inti",
    className: "bg-primary/10 text-primary",
  },
  saudara: {
    label: "Saudara",
    className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  teman: {
    label: "Teman",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  rekan_kerja: {
    label: "Rekan Kerja",
    className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  },
  tetangga: {
    label: "Tetangga",
    className: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  },
  lainnya: {
    label: "Lainnya",
    className: "bg-muted text-muted-foreground",
  },
};

const rsvpConfig: Record<RsvpStatus, { label: string; className: string }> = {
  confirmed: {
    label: "Hadir",
    className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  declined: {
    label: "Tidak Hadir",
    className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
  pending: {
    label: "Menunggu",
    className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  },
};

const rsvpCycle: RsvpStatus[] = ["pending", "confirmed", "declined"];

interface GuestTableProps {
  guests: Guest[];
  searchQuery: string;
  categoryFilter: GuestCategory | "all";
  onSearchChange: (q: string) => void;
  onCategoryFilterChange: (c: GuestCategory | "all") => void;
  onUpdateRsvp: (id: string, status: RsvpStatus) => void;
  onRemove: (id: string) => void;
  onAddClick: () => void;
  onToggleSouvenir: (id: string) => void;
  onToggleGuestBook: (id: string) => void;
  onShowQR: (guest: Guest) => void;
  onSendWhatsApp: (guest: Guest) => void;
}

export function GuestTable({
  guests,
  searchQuery,
  categoryFilter,
  onSearchChange,
  onCategoryFilterChange,
  onUpdateRsvp,
  onRemove,
  onAddClick,
  onToggleSouvenir,
  onToggleGuestBook,
  onShowQR,
  onSendWhatsApp,
}: GuestTableProps) {
  const [filterOpen, setFilterOpen] = useState(false);

  const filtered = guests.filter((g) => {
    const matchSearch = g.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase()) ||
      g.phone.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory =
      categoryFilter === "all" || g.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const categoryOptions: { value: GuestCategory | "all"; label: string }[] = [
    { value: "all", label: "Semua Kategori" },
    ...Object.entries(categoryConfig).map(([key, cfg]) => ({
      value: key as GuestCategory,
      label: cfg.label,
    })),
  ];

  return (
    <div className="rounded-xl border bg-card">
      <div className="border-b border-border/50 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari nama atau nomor telepon..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-transparent pl-9 pr-3 text-sm transition-all duration-200 outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
            />
          </div>
          <div className="flex items-center gap-2">
            <Popover open={filterOpen} onOpenChange={setFilterOpen}>
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    className="flex h-9 w-44 items-center justify-between rounded-lg border border-input bg-transparent pl-3 pr-2 text-sm transition-all duration-300 ease-premium outline-none hover:border-primary/40 hover:shadow-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
                  >
                    <Filter className="size-4 text-muted-foreground" />
                    <span className={cn(
                      "truncate max-w-28",
                      categoryFilter === "all" ? "text-muted-foreground" : "text-foreground"
                    )}>
                      {categoryOptions.find(o => o.value === categoryFilter)?.label || "Semua Kategori"}
                    </span>
                    <ChevronDown className={cn(
                      "size-4 shrink-0 transition-transform duration-300 ease-premium",
                      filterOpen ? "rotate-180 text-primary" : "text-muted-foreground"
                    )} />
                  </button>
                }
              />
              <PopoverContent
                className="w-(--anchor-width) p-0"
                side="bottom"
                align="start"
                sideOffset={4}
              >
                <Command>
                  <CommandInput placeholder="Cari kategori..." />
                  <CommandList>
                    <CommandEmpty>Tidak ditemukan</CommandEmpty>
                    <CommandGroup>
                      {categoryOptions.map((opt) => {
                        const isSelected = opt.value === categoryFilter;
                        return (
                          <CommandItem
                            key={opt.value}
                            value={opt.label}
                            onSelect={() => {
                              onCategoryFilterChange(opt.value);
                              setFilterOpen(false);
                            }}
                          >
                            <span className="flex-1">{opt.label}</span>
                            {isSelected && (
                              <Check className="size-4 text-primary shrink-0" />
                            )}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <button
              onClick={onAddClick}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm transition-all duration-300 ease-premium hover:bg-primary/90 active:scale-96"
            >
              <Plus className="size-4" />
              Tambah Tamu Baru
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm text-muted-foreground">
            {searchQuery || categoryFilter !== "all"
              ? "Tidak ada tamu yang sesuai dengan pencarian"
              : "Belum ada tamu. Klik &quot;Tambah Tamu Baru&quot; untuk memulai."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Nama Tamu
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Kategori
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                  Pax
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                  RSVP
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                  Check-In
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                  Souvenir
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                  Buku Tamu
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                  QR
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                  WhatsApp
                </th>
                <th className="w-12 px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                  Hapus
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filtered.map((guest) => {
                const cat = categoryConfig[guest.category];
                const rsvp = rsvpConfig[guest.rsvpStatus];
                return (
                  <tr
                    key={guest.id}
                    className={cn(
                      "transition-colors hover:bg-muted/20",
                      guest.hasCheckedIn && "bg-emerald-50/30 dark:bg-emerald-950/5"
                    )}
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{guest.name}</p>
                      {guest.phone && (
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {guest.phone}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium ${cat.className}`}
                      >
                        {cat.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-number font-medium">
                      {guest.totalGuests}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          const currentIdx = rsvpCycle.indexOf(guest.rsvpStatus);
                          const nextStatus =
                            rsvpCycle[(currentIdx + 1) % rsvpCycle.length];
                          onUpdateRsvp(guest.id, nextStatus);
                        }}
                        className={`inline-block cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-all duration-300 ease-premium hover:scale-105 active:scale-95 ${rsvp.className}`}
                        title="Klik untuk mengubah status RSVP"
                      >
                        {rsvp.label}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {guest.hasCheckedIn ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                          <Check className="size-3" />
                          Hadir
                        </span>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">
                          -
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => onToggleSouvenir(guest.id)}
                        className={cn(
                          "inline-flex items-center gap-1 text-[10px] font-medium transition-colors",
                          guest.hasTakenSouvenir
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Gift className={cn("size-3.5", guest.hasTakenSouvenir && "fill-emerald-500/20")} />
                        {guest.hasTakenSouvenir ? "Ya" : "Belum"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => onToggleGuestBook(guest.id)}
                        className={cn(
                          "inline-flex items-center gap-1 text-[10px] font-medium transition-colors",
                          guest.hasSignedGuestBook
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <BookOpen className={cn("size-3.5", guest.hasSignedGuestBook && "fill-emerald-500/20")} />
                        {guest.hasSignedGuestBook ? "Ya" : "Belum"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => onShowQR(guest)}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                        title="Tampilkan QR Code"
                      >
                        <QrCode className="size-3.5" />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {guest.phone && (
                        <button
                          onClick={() => onSendWhatsApp(guest)}
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-950/20"
                          title="Kirim Undangan WhatsApp"
                        >
                          <MessageCircle className="size-3.5" />
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => onRemove(guest.id)}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/20"
                        aria-label="Hapus tamu"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}