"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Check, QrCode, Gift, BookOpen, Smartphone, Scan } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Guest } from "@/types/wedding";
import { QRScanner } from "./QRScanner";

interface CheckInModeProps {
  guests: Guest[];
  onCheckIn: (id: string) => void;
  onToggleSouvenir: (id: string) => void;
  onToggleGuestBook: (id: string) => void;
  onShowQR: (guest: Guest) => void;
}

export function CheckInMode({
  guests,
  onCheckIn,
  onToggleSouvenir,
  onToggleGuestBook,
  onShowQR,
}: CheckInModeProps) {
  const [search, setSearch] = useState("");
  const [showScanner, setShowScanner] = useState(false);

  const filtered = guests.filter((g) => {
    const q = search.toLowerCase();
    return (
      g.name.toLowerCase().includes(q) ||
      g.phone.toLowerCase().includes(q)
    );
  });

  const checkedIn = filtered.filter((g) => g.hasCheckedIn).length;

  const handleQRScan = (decodedText: string) => {
    try {
      const qrData = JSON.parse(decodedText);
      const guestId = qrData.id;

      const guest = guests.find((g) => g.id === guestId);
      if (guest) {
        if (!guest.hasCheckedIn) {
          onCheckIn(guestId);
        }
      }
      setShowScanner(false);
    } catch (err) {
      console.error("Error parsing QR data:", err);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Smartphone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Cari nama atau nomor telepon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-card pl-9 pr-3 text-sm transition-all duration-200 outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowScanner(true)}
            className="flex h-10 items-center gap-2 rounded-xl border border-input bg-card px-4 text-sm font-medium transition-all duration-200 hover:border-primary/40 hover:shadow-sm"
          >
            <Scan className="size-4" />
            <span className="hidden sm:inline">Scan QR</span>
          </button>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{checkedIn}</span>
            <span>/</span>
            <span>{filtered.length}</span>
            <span>check-in</span>
          </div>
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border bg-card p-12 text-center"
          >
            <p className="text-sm text-muted-foreground">
              Tidak ada tamu yang cocok dengan pencarian
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((guest) => (
              <motion.div
                key={guest.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "relative overflow-hidden rounded-xl border bg-card p-4 transition-all duration-300 ease-premium",
                  guest.hasCheckedIn
                    ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/10"
                    : "hover:border-primary/30 hover:shadow-md"
                )}
              >
                <div className="mb-3">
                  <p className="font-medium">{guest.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {guest.phone}
                    <span className="mx-1.5">&middot;</span>
                    {guest.totalGuests} org
                    <span className="mx-1.5">&middot;</span>
                    {guest.category === "undangan_vip"
                      ? "VIP"
                      : guest.category === "keluarga_inti"
                        ? "Keluarga Inti"
                        : guest.category}
                  </p>
                  {guest.hasCheckedIn && guest.checkedInAt && (
                    <p className="mt-0.5 text-[10px] text-emerald-600 dark:text-emerald-400">
                      Check-in {new Date(guest.checkedInAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => onCheckIn(guest.id)}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all duration-300 ease-premium active:scale-95",
                      guest.hasCheckedIn
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 flex-1"
                    )}
                  >
                    {guest.hasCheckedIn ? (
                      <>
                        <Check className="size-3.5" />
                        Sudah Check-in
                      </>
                    ) : (
                      <>
                        <Check className="size-3.5" />
                        Check-In
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onShowQR(guest)}
                    className="flex size-9 items-center justify-center rounded-lg border border-input bg-transparent text-muted-foreground transition-colors hover:bg-muted"
                    title="Tampilkan QR Code"
                  >
                    <QrCode className="size-4" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-center gap-3 border-t border-border/40 pt-2.5">
                  <button
                    onClick={() => onToggleSouvenir(guest.id)}
                    className={cn(
                      "inline-flex items-center gap-1 text-[10px] font-medium transition-colors",
                      guest.hasTakenSouvenir
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Gift className={cn("size-3", guest.hasTakenSouvenir && "fill-emerald-500/20")} />
                    {guest.hasTakenSouvenir ? "Sudah" : "Souvenir"}
                  </button>

                  <button
                    onClick={() => onToggleGuestBook(guest.id)}
                    className={cn(
                      "inline-flex items-center gap-1 text-[10px] font-medium transition-colors",
                      guest.hasSignedGuestBook
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <BookOpen className={cn("size-3", guest.hasSignedGuestBook && "fill-emerald-500/20")} />
                    {guest.hasSignedGuestBook ? "Sudah" : "Buku Tamu"}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {showScanner && (
        <QRScanner
          onScan={handleQRScan}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}