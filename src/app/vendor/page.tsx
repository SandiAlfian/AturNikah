"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWeddingStore } from "@/store/useWeddingStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatCurrency, formatRupiahInput, formatDate } from "@/lib/format";
import { toast } from "sonner";
import type { Vendor, VendorBookingStatus, SourceDana, BudgetCategory } from "@/types/wedding";
import {
  Store, Building2, UtensilsCrossed, Palette, Camera, Shirt, Sparkles,
  Gem, Gift, Mail, GiftIcon, Music, Truck, Plus, MapPin, Phone,
  CalendarDays, ChevronRight, X, Wallet, FileText, CheckCircle,
  Clock, Users, IndianRupee, MessageCircle, Upload,
  Ban, ImageIcon, File,
} from "lucide-react";

function useIsClient() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  return mounted;
}

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); }, []);
  return now;
}

const categoryIconMap: Record<string, React.ElementType> = {
  gedung: Building2,
  katering: UtensilsCrossed,
  dekorasi: Palette,
  dokumentasi: Camera,
  busana: Shirt,
  mua: Sparkles,
  mahar: Gem,
  seserahan: Gift,
  undangan: Mail,
  souvenir: GiftIcon,
  mc_hiburan: Music,
  transportasi: Truck,
  akomodasi: Building2,
  lainnya: Store,
};

const categoryLabel: Record<string, string> = {
  gedung: "Gedung", katering: "Katering", dekorasi: "Dekorasi",
  dokumentasi: "Dokumentasi", busana: "Busana", mua: "MUA",
  mahar: "Mahar", seserahan: "Seserahan", undangan: "Undangan",
  souvenir: "Souvenir", mc_hiburan: "MC & Hiburan",
  transportasi: "Transportasi", akomodasi: "Akomodasi", lainnya: "Lainnya",
};

const bookingStatusConfig: Record<VendorBookingStatus, { label: string; dotColor: string; bgColor: string; textColor: string }> = {
  belum_deal: { label: "Belum Deal", dotColor: "bg-red-500", bgColor: "bg-red-50 dark:bg-red-950/20", textColor: "text-red-600 dark:text-red-400" },
  dp: { label: "DP", dotColor: "bg-yellow-500", bgColor: "bg-yellow-50 dark:bg-yellow-950/20", textColor: "text-yellow-600 dark:text-yellow-400" },
  lunas: { label: "Lunas", dotColor: "bg-green-500", bgColor: "bg-green-50 dark:bg-green-950/20", textColor: "text-green-600 dark:text-green-400" },
};

const categoryOptions = [
  { value: "gedung", label: "Gedung" },
  { value: "katering", label: "Katering" },
  { value: "dekorasi", label: "Dekorasi" },
  { value: "dokumentasi", label: "Dokumentasi" },
  { value: "busana", label: "Busana" },
  { value: "mua", label: "Makeup & Hairdo" },
  { value: "mahar", label: "Mahar" },
  { value: "seserahan", label: "Seserahan" },
  { value: "undangan", label: "Undangan" },
  { value: "souvenir", label: "Souvenir" },
  { value: "mc_hiburan", label: "MC & Hiburan" },
  { value: "transportasi", label: "Transportasi" },
  { value: "akomodasi", label: "Akomodasi" },
  { value: "lainnya", label: "Lainnya" },
];

const sourceOptions = [
  { value: "cpr", label: "Keluarga CPP" },
  { value: "cpw", label: "Keluarga CPW" },
  { value: "bersama", label: "Bersama" },
];

const sourceLabel: Record<SourceDana, string> = {
  cpr: "CPP",
  cpw: "CPW",
  bersama: "Bersama",
};

function parseDoc(entry: string) {
  const sep = entry.indexOf("||");
  if (sep === -1) {
    const ext = entry.split(";")[0].split("/")[1] || "";
    return { name: `dokumen.${ext}`, data: entry };
  }
  return { name: entry.slice(0, sep), data: entry.slice(sep + 2) };
}

function nearestDue(vendor: Vendor, now: Date | null): { date: string; label: string } | null {
  if (!now) return null;
  let nearest: { date: string; label: string } | null = null;
  for (const inst of vendor.installments) {
    if (inst.status === "paid" || !inst.dueDate) continue;
    const due = new Date(inst.dueDate);
    if (!nearest || due < new Date(nearest.date)) {
      nearest = { date: inst.dueDate, label: inst.label };
    }
  }
  return nearest;
}

function DocTooltip({ name, children }: { name: string; children: React.ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <div
      className="relative"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -top-1 left-1/2 z-50 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border bg-popover px-2.5 py-1.5 text-[11px] font-medium text-popover-foreground shadow-md"
          >
            {name}
            <div className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-popover" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function VendorCard({ vendor, onSelect }: { vendor: Vendor; onSelect: () => void }) {
  const isClient = useIsClient();
  const now = useNow();
  const Icon = categoryIconMap[vendor.category] ?? Store;
  const statusCfg = bookingStatusConfig[vendor.bookingStatus];
  const progress = vendor.contractValue > 0 ? (vendor.paidAmount / vendor.contractValue) * 100 : 0;
  const upcoming = nearestDue(vendor, now);
  const isOverdue = isClient && upcoming ? new Date(upcoming.date) < now! : false;

  return (
    <motion.button
      onClick={onSelect}
      className="group relative flex flex-col gap-3 rounded-xl border bg-card p-4 text-left text-sm ring-1 ring-foreground/5 transition-all duration-300 ease-premium hover:border-primary/30 hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98]"
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-start justify-between">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="size-5 text-primary" />
        </div>
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium", statusCfg.bgColor, statusCfg.textColor)}>
          <span className={cn("size-1.5 rounded-full", statusCfg.dotColor)} />
          {statusCfg.label}
        </span>
      </div>

      <div className="space-y-0.5">
        <p className="font-semibold text-foreground">{vendor.name}</p>
        <p className="text-xs text-muted-foreground">{vendor.picName}</p>
      </div>

      {vendor.documents.length > 0 && (
        <div className="flex items-center gap-1.5">
          {vendor.documents.slice(0, 4).map((doc, idx) => {
            const { name } = parseDoc(doc);
            const isImage = /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(name);
            return (
              <DocTooltip key={idx} name={name}>
                <div className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-muted/30 transition-all duration-200 ease-premium hover:border-primary/40 hover:shadow-sm hover:bg-muted/50">
                  {isImage ? (
                    <ImageIcon className="size-3.5 text-muted-foreground/80" />
                  ) : (
                    <File className="size-3.5 text-muted-foreground/80" />
                  )}
                </div>
              </DocTooltip>
            );
          })}
          {vendor.documents.length > 4 && (
            <span className="text-[10px] font-medium text-muted-foreground">
              +{vendor.documents.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Pembayaran</span>
          <span className="font-number font-medium">{formatCurrency(vendor.paidAmount)} / {formatCurrency(vendor.contractValue)}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500 ease-premium"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>

      {upcoming && (
        <div className={cn("flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium", isOverdue ? "bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400" : "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400")}>
          <CalendarDays className="size-3" />
            <span>{upcoming.label}: {formatDate(upcoming.date)}</span>
        </div>
      )}
    </motion.button>
  );
}

function SourceDanaPopover({
  open,
  onClose,
  onSelect,
  installmentLabel,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (source: SourceDana) => void;
  installmentLabel: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-60 bg-black/20 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-1/2 top-1/2 z-70 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl bg-card p-5 shadow-xl ring-1 ring-foreground/10"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Sumber Dana</h3>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                <X className="size-4" />
              </button>
            </div>
            <p className="mb-4 text-xs text-muted-foreground">
              Pilih sumber dana untuk pembayaran <span className="font-medium text-foreground">{installmentLabel}</span>
            </p>
            <div className="space-y-2">
              {sourceOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onSelect(opt.value as SourceDana)}
                  className="flex w-full items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm font-medium transition-all duration-200 ease-premium hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm active:scale-[0.98]"
                >
                  <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
                    <Users className="size-4 text-primary" />
                  </div>
                  <span>{opt.label}</span>
                  <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function VendorDetailModal({
  vendor,
  open,
  onOpenChange,
  onPayInstallment,
  onRemoveVendor,
  onUpdateVendor,
}: {
  vendor: Vendor | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPayInstallment: (vendorId: string, installmentId: string, paidBy: SourceDana) => void;
  onRemoveVendor: (id: string) => void;
  onUpdateVendor: (id: string, data: Partial<Vendor>) => void;
}) {
  const [tab, setTab] = useState<"payment" | "contact">("payment");
  const [payTarget, setPayTarget] = useState<{ vendorId: string; installmentId: string; label: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const isClient = useIsClient();
  const now = useNow();

  if (!vendor) return null;

  const Icon = categoryIconMap[vendor.category] ?? Store;
  const statusCfg = bookingStatusConfig[vendor.bookingStatus];

  const handlePay = (installmentId: string, label: string) => {
    setPayTarget({ vendorId: vendor.id, installmentId, label });
  };

  const handleSourceSelect = (source: SourceDana) => {
    if (payTarget) {
      onPayInstallment(payTarget.vendorId, payTarget.installmentId, source);
    }
    setPayTarget(null);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) { setPayTarget(null); setConfirmDelete(false); }
    onOpenChange(open);
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fileList = Array.from(files);
    setUploading(true);
    setUploadProgress({ current: 0, total: fileList.length });
    const newDocs: string[] = [];
    for (const file of fileList) {
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
      newDocs.push(`${file.name}||${dataUrl}`);
      setUploadProgress((prev) => ({ ...prev, current: prev.current + 1 }));
    }
    onUpdateVendor(vendor.id, { documents: [...vendor.documents, ...newDocs] });
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.success(`${newDocs.length} dokumen berhasil diupload`);
  };

  const removeDoc = (idx: number) => {
    const { name } = parseDoc(vendor.documents[idx]);
    onUpdateVendor(vendor.id, {
      documents: vendor.documents.filter((_, i) => i !== idx),
    });
    toast.success(`Dokumen "${name}" berhasil dihapus`);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="flex flex-col sm:max-w-xl bg-card max-h-[90vh] p-0 gap-0">
          <DialogHeader className="shrink-0 px-6 pt-6 pb-0">
            <div className="flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Icon className="size-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-lg font-semibold">{vendor.name}</DialogTitle>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="capitalize">{categoryLabel[vendor.category]}</span>
                  <span>·</span>
                  <span className={cn("inline-flex items-center gap-1.5", statusCfg.textColor)}>
                    <span className={cn("size-1.5 rounded-full", statusCfg.dotColor)} />
                    {statusCfg.label}
                  </span>
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="flex shrink-0 gap-0 border-b px-6 mt-4">
            <button
              onClick={() => setTab("payment")}
              className={cn(
                "flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition-all duration-200",
                tab === "payment" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Wallet className="size-3.5" />
              Pembayaran
            </button>
            <button
              onClick={() => setTab("contact")}
              className={cn(
                "flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition-all duration-200",
                tab === "contact" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <FileText className="size-3.5" />
              Kontak & Dokumen
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {tab === "payment" && (
              <div className="space-y-3">
                <div className="mb-4 rounded-lg border bg-muted/30 p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Nilai Kontrak</span>
                    <span className="font-number font-semibold">{formatCurrency(vendor.contractValue)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Telah Dibayar</span>
                    <span className="font-number font-medium text-green-600 dark:text-green-400">{formatCurrency(vendor.paidAmount)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Sisa</span>
                    <span className="font-number font-semibold text-primary">{formatCurrency(Math.max(vendor.contractValue - vendor.paidAmount, 0))}</span>
                  </div>
                </div>

                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Termin Pembayaran</p>
                {vendor.installments.map((inst) => {
                  const isPaid = inst.status === "paid";
                  const isOverdue = isClient && !isPaid && now ? new Date(inst.dueDate) < now : false;
                  return (
                    <div key={inst.id} className={cn("flex items-center justify-between rounded-lg border p-3 transition-all", isPaid ? "border-green-200 bg-green-50/50 dark:border-green-900/30 dark:bg-green-950/10" : "border-border bg-card")}>
                      <div className="flex items-start gap-3">
                        <div className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full", isPaid ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" : "bg-muted text-muted-foreground")}>
                          {isPaid ? <CheckCircle className="size-4" /> : <Clock className="size-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{inst.label}</p>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-number">{formatCurrency(inst.amount)}</span>
                            <span>·</span>
                            <span className={cn("font-number", isOverdue && "text-red-500 font-medium")}>
                              {formatDate(inst.dueDate)}
                            </span>
                          </div>
                          {inst.paidBy && (
                            <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-primary/5 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                              <Users className="size-3" />
                              {sourceLabel[inst.paidBy]}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0">
                        {isPaid ? (
                          <span className="text-[11px] font-medium text-green-600 dark:text-green-400">Lunas</span>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => handlePay(inst.id, inst.label)} className="text-xs gap-1">
                            <IndianRupee className="size-3" />
                            Bayar
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "contact" && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Kontak PIC</p>
                  <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="size-4 text-muted-foreground" />
                      <span>{vendor.picName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="size-4 text-muted-foreground" />
                      <span>{vendor.picPhone}</span>
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${vendor.picPhone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-2.5 text-sm font-medium text-foreground transition-all duration-300 ease-premium outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15 active:translate-y-px"
                  >
                    <MessageCircle className="size-4" />
                    Chat WhatsApp PIC
                  </a>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Dokumen</p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={handleFiles}
                    className="hidden"
                  />

                  <div className="space-y-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border p-6 transition-all duration-200 ease-premium hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
                    >
                      {uploading ? (
                        <>
                          <div className="flex items-center gap-2">
                            <svg className="size-5 animate-spin text-primary" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                            <span className="text-xs font-medium text-foreground">Mengupload... {uploadProgress.current}/{uploadProgress.total}</span>
                          </div>
                          <div className="h-1 w-full max-w-xs overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-primary transition-all duration-300 ease-premium"
                              style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }}
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <Upload className="size-8 text-muted-foreground/60" />
                          <p className="text-xs text-muted-foreground text-center">
                            Klik untuk upload<br />kontrak / invoice vendor
                          </p>
                        </>
                      )}
                    </button>
                  </div>

                  {vendor.documents.length > 0 && (
                    <div className="space-y-1.5">
                      {vendor.documents.map((doc, idx) => {
                        const { name, data } = parseDoc(doc);
                        const isImage = data.startsWith("data:image/");
                        return (
                          <div key={idx} className="flex items-center gap-2 rounded-lg border p-2.5 text-sm">
                            {isImage ? (
                              <img src={data} alt="" className="size-8 shrink-0 rounded object-cover" />
                            ) : (
                              <FileText className="size-4 shrink-0 text-muted-foreground" />
                            )}
                            <span className="flex-1 truncate text-xs">{name}</span>
                            <div className="flex items-center gap-1">
                              <a
                                href={data}
                                download={name}
                                className="flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:text-primary"
                                title="Unduh"
                              >
                                <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                              </a>
                              <button
                                onClick={() => removeDoc(idx)}
                                className="flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:text-red-500"
                                title="Hapus"
                              >
                                <Ban className="size-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="shrink-0 mx-0 mb-0 px-6 pb-6 pt-4 border-t-0 rounded-b-xl bg-card">
            <div className="flex w-full items-center justify-between">
              {vendor.bookingStatus === "belum_deal" && (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-all duration-200 ease-premium hover:text-red-600 dark:hover:text-red-400"
                >
                  <Ban className="size-3.5" />
                  Hapus vendor
                </button>
              )}
              <div className="ml-auto">
                <DialogClose render={<Button variant="outline">Tutup</Button>} />
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SourceDanaPopover
        open={payTarget !== null}
        onClose={() => setPayTarget(null)}
        onSelect={handleSourceSelect}
        installmentLabel={payTarget?.label ?? ""}
      />

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Hapus Vendor</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus <span className="font-medium text-foreground">{vendor.name}</span>? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                onRemoveVendor(vendor.id);
                setConfirmDelete(false);
                onOpenChange(false);
                toast.success(`Vendor "${vendor.name}" berhasil dihapus`);
              }}
            >
              Hapus Vendor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AddVendorModal({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (vendor: Vendor) => void;
}) {
  const [formKey, setFormKey] = useState(0);
  const [name, setName] = useState("");
  const [picName, setPicName] = useState("");
  const [picPhone, setPicPhone] = useState("");
  const [category, setCategory] = useState<BudgetCategory>("lainnya");
  const [contractValue, setContractValue] = useState("");
  const [notes, setNotes] = useState("");
  const [scheme, setScheme] = useState<"full" | "dp">("full");
  const [dueDate, setDueDate] = useState("");
  const [dpPercent, setDpPercent] = useState("30");
  const [dpDueDate, setDpDueDate] = useState("");
  const [remainingDueDate, setRemainingDueDate] = useState("");

  const amount = useMemo(() => parseInt(contractValue.replace(/\D/g, ""), 10) || 0, [contractValue]);
  const dpAmount = useMemo(() => Math.round(amount * (parseInt(dpPercent) || 0) / 100), [amount, dpPercent]);

  const reset = () => {
    setName(""); setPicName(""); setPicPhone(""); setCategory("lainnya"); setContractValue(""); setNotes("");
    setScheme("full"); setDueDate(""); setDpPercent("30"); setDpDueDate(""); setRemainingDueDate("");
    setFormKey((k) => k + 1);
  };

  const handleSubmit = () => {
    if (!name.trim() || amount <= 0) return;

    const installments: Vendor["installments"] = [];
    if (scheme === "full") {
      installments.push({
        id: `vinst-${Date.now()}-1`, term: 1, label: "Pembayaran Penuh", amount,
        dueDate, status: "unpaid",
      });
    } else {
      installments.push({
        id: `vinst-${Date.now()}-1`, term: 1, label: `DP ${dpPercent}%`, amount: dpAmount,
        dueDate: dpDueDate, status: "unpaid",
      });
      const remaining = amount - dpAmount;
      if (remaining > 0) {
        installments.push({
          id: `vinst-${Date.now()}-2`, term: 2, label: "Pelunasan", amount: remaining,
          dueDate: remainingDueDate, status: "unpaid",
        });
      }
    }

    const vendor: Vendor = {
      id: `vdr-${Date.now()}`,
      name: name.trim(),
      picName: picName.trim(),
      picPhone: picPhone.trim(),
      category,
      contractValue: amount,
      paidAmount: 0,
      bookingStatus: "belum_deal",
      notes,
      installments,
      documents: [],
    };
    onAdd(vendor);
    reset();
    onOpenChange(false);
    toast.success(`Vendor "${name.trim()}" berhasil ditambahkan`);
  };

  return (
    <Dialog key={formKey} open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tambah Vendor</DialogTitle>
          <DialogDescription>Tambahkan vendor baru untuk pernikahan Anda</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Nama Vendor
            </label>
            <Input placeholder="Contoh: Gedung Sasono Utomo" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Nama PIC
              </label>
              <Input placeholder="Nama kontak" value={picName} onChange={(e) => setPicName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                No. HP PIC
              </label>
              <Input placeholder="08xxxxxxxxxx" value={picPhone} onChange={(e) => setPicPhone(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Kategori
            </label>
            <Select value={category} onValueChange={(v) => setCategory(v as BudgetCategory)}>
              <SelectTrigger className="w-full">
                {category ? (
                  <span>{categoryOptions.find((opt) => opt.value === category)?.label}</span>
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
              Nilai Kontrak
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-number">Rp</span>
              <Input type="text" inputMode="numeric" placeholder="0" value={formatRupiahInput(contractValue)} onChange={(e) => setContractValue(e.target.value.replace(/\D/g, ""))} className="pl-10 font-number" />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Metode Pembayaran
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setScheme("full")}
                className={cn(
                  "flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-200",
                  scheme === "full"
                    ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20"
                    : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                )}
              >
                Bayar Penuh
              </button>
              <button
                type="button"
                onClick={() => setScheme("dp")}
                className={cn(
                  "flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-200",
                  scheme === "dp"
                    ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20"
                    : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                )}
              >
                Bertahap (DP)
              </button>
            </div>
          </div>

          {scheme === "full" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Tenggat Pembayaran
              </label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          )}

          {scheme === "dp" && (
            <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Pengaturan DP</p>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Persentase DP
                </label>
                <div className="flex gap-2">
                  {["30", "40", "50"].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDpPercent(pct)}
                      className={cn(
                        "flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-200",
                        dpPercent === pct
                          ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20"
                          : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                      )}
                    >
                      {pct}%
                    </button>
                  ))}
                  <div className="relative flex-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="%"
                      value={dpPercent}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, "");
                        if (v === "" || (parseInt(v) >= 0 && parseInt(v) <= 100)) setDpPercent(v);
                      }}
                      className="h-full w-full rounded-lg border border-input bg-transparent px-2 text-xs font-number text-center transition-all duration-200 outline-none hover:border-primary/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15"
                    />
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground font-number">
                  DP: {formatCurrency(dpAmount)} · Sisa: {formatCurrency(amount - dpAmount)}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Tenggat DP
                  </label>
                  <Input type="date" value={dpDueDate} onChange={(e) => setDpDueDate(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Tenggat Pelunasan
                  </label>
                  <Input type="date" value={remainingDueDate} onChange={(e) => setRemainingDueDate(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Catatan Khusus
            </label>
            <textarea
              placeholder="Catatan tentang vendor ini..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[80px] w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-all duration-200 outline-none hover:border-primary/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15 placeholder:text-muted-foreground resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { reset(); onOpenChange(false); }}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim() || amount <= 0}>
            <Plus className="size-4" />
            Simpan Vendor
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function VendorPage() {
  const { vendors, addVendor, removeVendor, updateVendor, payVendorInstallment } = useWeddingStore();

  const [detailVendorId, setDetailVendorId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const now = useNow();

  const detailVendor = useMemo(
    () => vendors.find((v) => v.id === detailVendorId) ?? null,
    [vendors, detailVendorId]
  );

  const totalKontrak = vendors.reduce((sum, v) => sum + v.contractValue, 0);
  const totalTerbayar = vendors.reduce((sum, v) => sum + v.paidAmount, 0);

  const nearestDeadline = useMemo(() => {
    if (!now) return null;
    let nearest: { vendor: Vendor; installment: (typeof vendors)[0]["installments"][0] } | null = null;
    for (const v of vendors) {
      for (const i of v.installments) {
        if (i.status === "paid") continue;
        const due = new Date(i.dueDate);
        if (due >= now && (!nearest || due < new Date(nearest.installment.dueDate))) {
          nearest = { vendor: v, installment: i };
        }
      }
    }
    return nearest;
  }, [vendors]);

  const handleVendorClick = (vendor: Vendor) => {
    setDetailVendorId(vendor.id);
    setDetailOpen(true);
  };

  const handlePay = (vendorId: string, installmentId: string, paidBy: SourceDana) => {
    payVendorInstallment(vendorId, installmentId, paidBy);
    setDetailOpen(false);
    setDetailVendorId(null);
    toast.success("Pembayaran berhasil dicatat");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vendor</h1>
          <p className="text-sm text-muted-foreground">Kelola vendor pernikahan dan lacak pembayaran</p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="gap-2 shadow-sm transition-all duration-300 ease-premium active:scale-96">
          <Plus className="size-4" />
          Tambah Vendor
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 ring-1 ring-foreground/5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <Store className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Vendor Dibutuhkan</p>
              <p className="text-xl font-bold font-number">{vendors.length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 ring-1 ring-foreground/5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <CheckCircle className="size-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Vendor Telah Di-Booking</p>
              <p className="text-xl font-bold font-number">
                {vendors.filter((v) => v.bookingStatus === "dp" || v.bookingStatus === "lunas").length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 ring-1 ring-foreground/5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <CalendarDays className="size-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Tenggat Pembayaran Terdekat</p>
              {nearestDeadline ? (
                <div>
                  <p className="text-sm font-semibold leading-tight">{nearestDeadline.vendor.name}</p>
                  <p className="font-number text-xs text-muted-foreground">{formatCurrency(nearestDeadline.installment.amount)}</p>
                </div>
              ) : (
                <p className="text-sm font-semibold text-muted-foreground">Tidak ada</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {vendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} onSelect={() => handleVendorClick(vendor)} />
        ))}
      </div>

      {vendors.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Store className="size-12 text-muted-foreground/30" />
          <p className="mt-3 text-sm font-medium text-muted-foreground">Belum ada vendor</p>
          <p className="text-xs text-muted-foreground/60">Tambahkan vendor pertama Anda</p>
        </div>
      )}

      <VendorDetailModal
        vendor={detailVendor}
        open={detailOpen}
        onOpenChange={(o) => { if (!o) { setDetailOpen(false); setDetailVendorId(null); } }}
        onPayInstallment={handlePay}
        onRemoveVendor={removeVendor}
        onUpdateVendor={updateVendor}
      />

      <AddVendorModal open={addOpen} onOpenChange={setAddOpen} onAdd={addVendor} />
    </div>
  );
}
