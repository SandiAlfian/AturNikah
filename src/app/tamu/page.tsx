"use client";

import { useState } from "react";
import { useWeddingStore } from "@/store/useWeddingStore";
import { GuestMetrics } from "@/components/tamu/GuestMetrics";
import { GuestTable } from "@/components/tamu/GuestTable";
import { CheckInMode } from "@/components/tamu/CheckInMode";
import { AddGuestModal } from "@/components/tamu/AddGuestModal";
import { EditQuotaModal } from "@/components/tamu/EditQuotaModal";
import { QRCodeModal } from "@/components/tamu/QRCodeModal";
import { Button } from "@/components/ui/button";
import { Plus, LogIn, List } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GuestCategory, RsvpStatus, Guest } from "@/types/wedding";

const generateWhatsAppMessage = (
  guest: Guest,
  weddingDetails: {
    groomName: string;
    brideName: string;
    weddingDate: string;
    weddingLocation: string;
    digitalInvitationUrl: string;
  }
): string => {
  const { groomName, brideName, weddingDate, weddingLocation, digitalInvitationUrl } = weddingDetails;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const message = `Kepada Yth. ${guest.name}

Assalamu'alaikum Warahmatullahi Wabarakatuh,

Dengan segala hormat, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan:

${groomName || "Mempelai Pria"} & ${brideName || "Mempelai Wanita"} |

 ${formatDate(weddingDate)}
 ${weddingLocation || "Lokasi Akad & Resepsi"}

Undangan digital lengkap dapat diakses melalui:
${digitalInvitationUrl || "Link undangan digital"}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.

Atas perhatian dan kehadirannya, kami ucapkan terima kasih.

Wassalamu'alaikum Warahmatullahi Wabarakatuh.`;

  return encodeURIComponent(message);
};

type ViewMode = "management" | "checkin";

export default function TamuPage() {
  const {
    guests,
    invitationQuota,
    addGuest,
    updateGuest,
    removeGuest,
    setInvitationQuota,
    checkInGuest,
    toggleSouvenir,
    toggleGuestBook,
    weddingDetails,
  } = useWeddingStore();

  const [viewMode, setViewMode] = useState<ViewMode>("management");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<GuestCategory | "all">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [quotaModalOpen, setQuotaModalOpen] = useState(false);
  const [qrGuest, setQrGuest] = useState<Guest | null>(null);

  const handleUpdateRsvp = (id: string, status: RsvpStatus) => {
    updateGuest(id, { rsvpStatus: status });
  };

  const handleRemove = (id: string) => {
    removeGuest(id);
  };

  const handleQuotaSave = (quota: number) => {
    setInvitationQuota(quota);
  };

  const handleSendWhatsApp = (guest: Guest) => {
    const message = generateWhatsAppMessage(guest, weddingDetails);
    const phone = guest.phone.replace(/^0/, "62").replace(/[^0-9]/g, "");
    const whatsappUrl = `https://wa.me/${phone}?text=${message}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tamu Undangan</h1>
          <p className="text-sm text-muted-foreground">
            {viewMode === "management"
              ? "Kelola daftar tamu undangan pernikahan"
              : "Mode check-in untuk meja registrasi hari H"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-lg border border-input bg-card p-0.5">
            <button
              onClick={() => setViewMode("management")}
              className={cn(
                "inline-flex items-center justify-center rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200",
                viewMode === "management"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="size-3.5" />
              <span className="hidden sm:inline ml-1.5">Manajemen</span>
            </button>
            <button
              onClick={() => setViewMode("checkin")}
              className={cn(
                "inline-flex items-center justify-center rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200",
                viewMode === "checkin"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LogIn className="size-3.5" />
              <span className="hidden sm:inline ml-1.5">Check-In</span>
            </button>
          </div>
          <AddGuestModal onAdd={addGuest} open={modalOpen} onOpenChange={setModalOpen} />
        </div>
      </div>

      <GuestMetrics
        guests={guests}
        maxQuota={invitationQuota}
        onQuotaEdit={() => setQuotaModalOpen(true)}
      />

      <EditQuotaModal
        open={quotaModalOpen}
        onOpenChange={setQuotaModalOpen}
        currentQuota={invitationQuota}
        onSave={handleQuotaSave}
      />

      {viewMode === "checkin" ? (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            Check-In Tamu
          </h2>
          <CheckInMode
            guests={guests}
            onCheckIn={checkInGuest}
            onToggleSouvenir={toggleSouvenir}
            onToggleGuestBook={toggleGuestBook}
            onShowQR={(guest) => setQrGuest(guest)}
          />
        </div>
      ) : (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            Daftar Tamu
          </h2>
          <GuestTable
            guests={guests}
            searchQuery={searchQuery}
            categoryFilter={categoryFilter}
            onSearchChange={setSearchQuery}
            onCategoryFilterChange={setCategoryFilter}
            onUpdateRsvp={handleUpdateRsvp}
            onRemove={handleRemove}
            onAddClick={() => setModalOpen(true)}
            onToggleSouvenir={toggleSouvenir}
            onToggleGuestBook={toggleGuestBook}
            onShowQR={(guest) => setQrGuest(guest)}
            onSendWhatsApp={handleSendWhatsApp}
          />
        </div>
      )}

      <QRCodeModal
        open={!!qrGuest}
        onOpenChange={(o) => !o && setQrGuest(null)}
        guestName={qrGuest?.name || ""}
        guestPhone={qrGuest?.phone || ""}
        guestId={qrGuest?.id || ""}
      />
    </div>
  );
}