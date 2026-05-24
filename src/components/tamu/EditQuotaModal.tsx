"use client";

import { useState } from "react";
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

interface EditQuotaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentQuota: number;
  onSave: (quota: number) => void;
}

export function EditQuotaModal({
  open,
  onOpenChange,
  currentQuota,
  onSave,
}: EditQuotaModalProps) {
  const [quota, setQuota] = useState(String(currentQuota));

  const handleSave = () => {
    const value = parseInt(quota, 10);
    if (value > 0 && value <= 99999) {
      onSave(value);
      onOpenChange(false);
    }
  };

  return (
    <Dialog key={String(currentQuota) + String(open)} open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Kuota Undangan</DialogTitle>
          <DialogDescription>
            Tentukan jumlah maksimal tamu yang akan diundang.
          </DialogDescription>
        </DialogHeader>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Jumlah Kuota Maksimal
          </label>
          <Input
            type="number"
            min="1"
            max="99999"
            value={quota}
            onChange={(e) => setQuota(e.target.value)}
            className="font-number"
          />
          {parseInt(quota, 10) <= 0 && (
            <p className="mt-1 text-[11px] text-red-500">
              Jumlah tidak boleh negatif.
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            onClick={handleSave}
            disabled={!quota || parseInt(quota, 10) <= 0}
          >
            Simpan Kuota
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}