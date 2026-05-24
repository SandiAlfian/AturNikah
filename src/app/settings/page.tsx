"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWeddingStore } from "@/store/useWeddingStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import {
  Bell,
  Download,
  Info,
  Moon,
  Sun,
  User,
  MapPin,
  Calendar,
  Link as LinkIcon,
  Volume2,
  Vibrate,
  Mail,
  Trash2,
  Shield,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { weddingDetails, updateWeddingDetails } = useWeddingStore();
  const {
    notifications,
    setEmailNotifications,
    setPushNotifications,
    setSoundEnabled,
    setVibrationEnabled,
  } = useSettingsStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const [groom, setGroom] = useState(weddingDetails.groomName);
  const [bride, setBride] = useState(weddingDetails.brideName);
  const [date, setDate] = useState(weddingDetails.weddingDate);
  const [location, setLocation] = useState(weddingDetails.weddingLocation);
  const [inviteUrl, setInviteUrl] = useState(weddingDetails.digitalInvitationUrl);

  const handleSaveWeddingDetails = () => {
    updateWeddingDetails({
      groomName: groom,
      brideName: bride,
      weddingDate: date,
      weddingLocation: location,
      digitalInvitationUrl: inviteUrl,
    });
    toast.success("Detail pernikahan berhasil disimpan");
  };

  const handleExport = () => {
    const data = {
      weddingDetails,
      guests: useWeddingStore.getState().guests,
      budgets: useWeddingStore.getState().budgets,
      vendors: useWeddingStore.getState().vendors,
      timelineTasks: useWeddingStore.getState().timelineTasks,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aturnikah-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data berhasil diexport");
  };

  const handleReset = () => {
    if (confirm("Yakin ingin mereset semua data? Tindakan ini tidak bisa dibatalkan.")) {
      // Reset semua data di wedding store
      useWeddingStore.getState().resetAllData();
      // Reset semua settings
      useSettingsStore.getState().resetAllSettings();
      // Hapus localStorage
      localStorage.removeItem("aturnikah-wedding");
      localStorage.removeItem("aturnikah-settings");
      // Reload halaman
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Pengaturan</h1>
        <p className="text-sm text-muted-foreground">Kelola preferensi dan data pernikahan Anda</p>
      </div>

      {/* Wedding Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="size-4 text-primary" />
            <CardTitle>Detail Pernikahan</CardTitle>
          </div>
          <CardDescription>Informasi utama pasangan dan acara pernikahan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Nama Mempelai Pria</label>
              <div className="relative">
                <User className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-8" value={groom} onChange={(e) => setGroom(e.target.value)} placeholder="Nama pria" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Nama Mempelai Wanita</label>
              <div className="relative">
                <User className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-8" value={bride} onChange={(e) => setBride(e.target.value)} placeholder="Nama wanita" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Tanggal Pernikahan</label>
              <div className="relative">
                <Calendar className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-8" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Lokasi</label>
              <div className="relative">
                <MapPin className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-8" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Lokasi acara" />
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <label className="text-xs font-medium text-muted-foreground">URL Undangan Digital</label>
              <div className="relative">
                <LinkIcon className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-8" value={inviteUrl} onChange={(e) => setInviteUrl(e.target.value)} placeholder="https://undangan.example.com" />
              </div>
            </div>
          </div>
          <Button className="mt-4" onClick={handleSaveWeddingDetails}>Simpan Detail</Button>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            {mounted && theme === "dark" ? <Moon className="size-4 text-primary" /> : <Sun className="size-4 text-primary" />}
            <CardTitle>Tampilan</CardTitle>
          </div>
          <CardDescription>Atur tema tampilan aplikasi</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-3">
              {mounted && (theme === "dark" ? (
                <Moon className="size-5 text-muted-foreground" />
              ) : (
                <Sun className="size-5 text-muted-foreground" />
              ))}
              <div>
                <p className="text-sm font-medium">Mode {mounted ? (theme === "dark" ? "Gelap" : "Terang") : "..."}</p>
                <p className="text-xs text-muted-foreground">Gunakan tema gelap untuk kenyamanan mata</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {mounted ? (theme === "dark" ? "Terang" : "Gelap") : "..."}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-primary" />
            <CardTitle>Notifikasi</CardTitle>
          </div>
          <CardDescription>Atur preferensi notifikasi aplikasi</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-3">
              <Mail className="size-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Notifikasi Email</p>
                <p className="text-xs text-muted-foreground">Terima update via email</p>
              </div>
            </div>
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={notifications.email}
              onChange={(e) => setEmailNotifications(e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-3">
              <Vibrate className="size-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Notifikasi Push</p>
                <p className="text-xs text-muted-foreground">Notifikasi real-time di perangkat</p>
              </div>
            </div>
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={notifications.push}
              onChange={(e) => setPushNotifications(e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-3">
              <Volume2 className="size-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Suara</p>
                <p className="text-xs text-muted-foreground">Aktifkan suara notifikasi</p>
              </div>
            </div>
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={notifications.soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-3">
              <Vibrate className="size-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Getar</p>
                <p className="text-xs text-muted-foreground">Aktifkan getaran notifikasi</p>
              </div>
            </div>
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={notifications.vibrationEnabled}
              onChange={(e) => setVibrationEnabled(e.target.checked)}
            />
          </label>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="size-4 text-primary" />
            <CardTitle>Data</CardTitle>
          </div>
          <CardDescription>Kelola dan backup data pernikahan Anda</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start gap-2" onClick={handleExport}>
            <Download className="size-4" />
            Export Data (JSON)
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2 text-destructive hover:text-destructive" onClick={handleReset}>
            <Trash2 className="size-4" />
            Reset Semua Data
          </Button>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="size-4 text-primary" />
            <CardTitle>Tentang</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div className="flex justify-between">
            <span>Aplikasi</span>
            <span className="text-foreground">AturNikah</span>
          </div>
          <div className="flex justify-between">
            <span>Versi</span>
            <span className="text-foreground">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span>Framework</span>
            <span className="text-foreground">Next.js 16</span>
          </div>
          <p className="pt-2 text-xs">
            AturNikah membantu Anda merencanakan pernikahan dengan mudah — kelola anggaran, tamu, vendor, dan jadwal dalam satu aplikasi.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
