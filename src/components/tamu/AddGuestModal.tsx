"use client";

import { useState, useMemo } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import type { Guest, GuestCategory, GuestSide } from "@/types/wedding";

const categoryOptions = [
  { value: "undangan_vip", label: "VIP" },
  { value: "keluarga_inti", label: "Keluarga Inti" },
  { value: "saudara", label: "Saudara" },
  { value: "teman", label: "Teman" },
  { value: "rekan_kerja", label: "Rekan Kerja" },
  { value: "tetangga", label: "Tetangga" },
  { value: "lainnya", label: "Lainnya" },
];

const sideOptions = [
  { value: "pria", label: "Mempelai Pria" },
  { value: "wanita", label: "Mempelai Wanita" },
  { value: "umum", label: "Umum" },
];

interface AddGuestModalProps {
  onAdd: (guest: Guest) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddGuestModal({ onAdd, open, onOpenChange }: AddGuestModalProps) {
  const [name, setName] = useState("");
  const [kategori, setKategori] = useState<GuestCategory>("teman");
  const [side, setSide] = useState<GuestSide>("umum");
  const [kuota, setKuota] = useState("1");
  const [phone, setPhone] = useState("");

  const totalGuests = useMemo(
    () => Math.max(1, parseInt(kuota, 10) || 1),
    [kuota]
  );

  const resetForm = () => {
    setName("");
    setKategori("teman");
    setSide("umum");
    setKuota("1");
    setPhone("");
  };

  const handleSubmit = () => {
    if (!name.trim()) return;

    const newGuest: Guest = {
      id: `gst-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      side,
      category: kategori,
      rsvpStatus: "pending",
      plusOne: totalGuests > 1,
      totalGuests,
      invitationSent: false,
      notes: "",
      address: "",
      hasCheckedIn: false,
      checkedInAt: "",
      hasTakenSouvenir: false,
      hasSignedGuestBook: false,
    };

    onAdd(newGuest);
    resetForm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tambah Tamu Baru</DialogTitle>
          <DialogDescription>
            Tambah data tamu undangan pernikahan. Data akan tersimpan secara otomatis.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Nama Lengkap
            </label>
            <Input
              placeholder="Contoh: Budi Santoso"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Kategori
              </label>
              <Select
                value={kategori}
                onValueChange={(v) => setKategori(v as GuestCategory)}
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
                Pihak
              </label>
              <Select
                value={side}
                onValueChange={(v) => setSide(v as GuestSide)}
              >
                <SelectTrigger className="w-full">
                  {side ? (
                    <span>{sideOptions.find((opt) => opt.value === side)?.label}</span>
                  ) : (
                    <SelectValue placeholder="Pilih pihak" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {sideOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Kuota Bawaan (Orang)
              </label>
              <Input
                type="number"
                min="1"
                placeholder="1"
                value={kuota}
                onChange={(e) => setKuota(e.target.value)}
                className="font-number"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                No. WhatsApp (Opsional)
              </label>
              <Input
                type="tel"
                placeholder="08123456789"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleSubmit}>
            <Plus className="size-4" />
            Simpan Tamu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}