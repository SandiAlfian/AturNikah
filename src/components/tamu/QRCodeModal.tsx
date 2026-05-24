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

interface QRCodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  guestName: string;
  guestPhone: string;
  guestId: string;
}

export function QRCodeModal({
  open,
  onOpenChange,
  guestName,
  guestPhone,
  guestId,
}: QRCodeModalProps) {
  const qrData = JSON.stringify({ id: guestId, phone: guestPhone, name: guestName });
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>QR Code Tamu</DialogTitle>
          <DialogDescription>
            Scan QR code untuk check-in cepat tamu undangan.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="rounded-xl border-2 border-primary/20 bg-white p-3 shadow-sm">
            <img
              src={qrUrl}
              alt={`QR Code untuk ${guestName}`}
              className="size-52"
              width={250}
              height={250}
            />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">{guestName}</p>
            <p className="text-xs text-muted-foreground">{guestPhone}</p>
          </div>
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