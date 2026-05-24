"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Budget,
  BudgetParty,
  BudgetStatus,
  PartyBudget,
  Guest,
  GuestSide,
  RsvpStatus,
  GuestCategory,
  TimelineTask,
  TaskCategory,
  TaskPriority,
  Vendor,
  VendorBookingStatus,
  VendorInstallment,
  SourceDana,
} from "@/types/wedding";

interface WeddingDetails {
  groomName: string;
  brideName: string;
  weddingDate: string;
  weddingLocation: string;
  digitalInvitationUrl: string;
}

interface WeddingState {
  invitationQuota: number;
  partyBudgets: PartyBudget[];
  budgets: Budget[];
  guests: Guest[];
  timelineTasks: TimelineTask[];
  weddingDetails: WeddingDetails;
  vendors: Vendor[];
  setInvitationQuota: (quota: number) => void;
  setPartyBudget: (party: BudgetParty, amount: number) => void;
  addBudget: (budget: Budget) => void;
  updateBudget: (id: string, data: Partial<Budget>) => void;
  removeBudget: (id: string) => void;
  addGuest: (guest: Guest) => void;
  updateGuest: (id: string, data: Partial<Guest>) => void;
  removeGuest: (id: string) => void;
  checkInGuest: (id: string) => void;
  toggleSouvenir: (id: string) => void;
  toggleGuestBook: (id: string) => void;
  addTask: (task: TimelineTask) => void;
  updateTask: (id: string, data: Partial<TimelineTask>) => void;
  removeTask: (id: string) => void;
  toggleTaskCompletion: (id: string) => void;
  updateWeddingDetails: (details: Partial<WeddingDetails>) => void;
  addVendor: (vendor: Vendor) => void;
  updateVendor: (id: string, data: Partial<Vendor>) => void;
  removeVendor: (id: string) => void;
  payVendorInstallment: (
    vendorId: string,
    installmentId: string,
    paidBy: SourceDana
  ) => void;
  resetAllData: () => void;
}

const defaultPartyBudgets: PartyBudget[] = [
  { party: "cpr", allocatedAmount: 50000000 },
  { party: "cpw", allocatedAmount: 50000000 },
  { party: "bersama", allocatedAmount: 100000000 },
];

const defaultWeddingDetails: WeddingDetails = {
  groomName: "",
  brideName: "",
  weddingDate: "",
  weddingLocation: "",
  digitalInvitationUrl: "",
};

const defaultBudgets: Budget[] = [
  {
    id: "bgt-1",
    category: "gedung",
    item: "Gedung Pernikahan",
    estimatedCost: 25000000,
    actualCost: 25000000,
    paidAmount: 12500000,
    party: "bersama",
    status: "partial",
    notes: "Gedung Sasono Utomo, Paket Akad + Resepsi",
    dueDate: "2026-08-15",
    vendor: "Gedung Sasono Utomo",
    payments: [
      { id: "pay-1", amount: 12500000, date: "2026-05-01" },
    ],
  },
  {
    id: "bgt-2",
    category: "katering",
    item: "Paket Prasmanan (500 pax)",
    estimatedCost: 35000000,
    actualCost: 0,
    paidAmount: 0,
    party: "bersama",
    status: "unpaid",
    notes: "Menu Nasi Kotak + Prasmanan, 500 porsi",
    dueDate: "2026-08-10",
    vendor: "Catering Aisha",
    payments: [],
  },
  {
    id: "bgt-3",
    category: "dekorasi",
    item: "Dekorasi Pelaminan & Venue",
    estimatedCost: 15000000,
    actualCost: 15000000,
    paidAmount: 15000000,
    party: "bersama",
    status: "paid",
    notes: "Dekorasi klasik tema emerald green",
    dueDate: "2026-08-14",
    vendor: "Dekorasi Indah",
    payments: [],
  },
  {
    id: "bgt-4",
    category: "busana",
    item: "Busana Pengantin Wanita (Sewa)",
    estimatedCost: 8000000,
    actualCost: 8000000,
    paidAmount: 4000000,
    party: "cpw",
    status: "partial",
    notes: "2 pasang baju adat + gaun resepsi",
    dueDate: "2026-08-01",
    vendor: "Butik Pengantin Ayu",
    payments: [],
  },
  {
    id: "bgt-5",
    category: "busana",
    item: "Jas & Beskap Pria (Sewa)",
    estimatedCost: 3500000,
    actualCost: 3500000,
    paidAmount: 3500000,
    party: "cpr",
    status: "paid",
    notes: "Jas hitam + beskap adat Jawa",
    dueDate: "2026-08-01",
    vendor: "Butik Pengantin Ayu",
    payments: [],
  },
  {
    id: "bgt-6",
    category: "mua",
    item: "Makeup & Hairdo Pengantin",
    estimatedCost: 4000000,
    actualCost: 0,
    paidAmount: 0,
    party: "cpw",
    status: "unpaid",
    notes: "Makeup pengantin + rias ibu-ibu",
    dueDate: "2026-08-14",
    vendor: "MUA Rini",
    payments: [],
  },
  {
    id: "bgt-7",
    category: "mahar",
    item: "Mahar Logam Mulia 22gr",
    estimatedCost: 22000000,
    actualCost: 22000000,
    paidAmount: 22000000,
    party: "cpr",
    status: "paid",
    notes: "Emas Antam 22 gram + uang mahar Rp10.000",
    dueDate: "2026-08-01",
    vendor: "Pegadaian",
    payments: [],
  },
  {
    id: "bgt-8",
    category: "seserahan",
    item: "Seserahan 6 Box",
    estimatedCost: 5000000,
    actualCost: 5000000,
    paidAmount: 5000000,
    party: "cpr",
    status: "paid",
    notes: "Paket seserahan lengkap: alat sholat, parfum, makeup, tas, sepatu, kain",
    dueDate: "2026-08-10",
    vendor: "Toko Seserahan Java",
    payments: [],
  },
  {
    id: "bgt-9",
    category: "dokumentasi",
    item: "Foto & Video",
    estimatedCost: 12000000,
    actualCost: 0,
    paidAmount: 3000000,
    party: "bersama",
    status: "partial",
    notes: "Paket premium: 2 videografer + 2 fotografer + album",
    dueDate: "2026-08-14",
    vendor: "Visual Weddings",
    payments: [],
  },
  {
    id: "bgt-10",
    category: "mc_hiburan",
    item: "MC & Hiburan",
    estimatedCost: 7000000,
    actualCost: 0,
    paidAmount: 0,
    party: "bersama",
    status: "unpaid",
    notes: "MC profesional + organ tunggal + penyanyi",
    dueDate: "2026-08-10",
    vendor: "Hiburan Seni Budaya",
    payments: [],
  },
  {
    id: "bgt-11",
    category: "undangan",
    item: "Cetak Undangan 300 pcs",
    estimatedCost: 3000000,
    actualCost: 3000000,
    paidAmount: 3000000,
    party: "bersama",
    status: "paid",
    notes: "Undangan model French paper gold print",
    dueDate: "2026-07-15",
    vendor: "Percetakan Cepat",
    payments: [],
  },
  {
    id: "bgt-12",
    category: "souvenir",
    item: "Souvenir Tamu 500 pcs",
    estimatedCost: 7500000,
    actualCost: 0,
    paidAmount: 2000000,
    party: "bersama",
    status: "partial",
    notes: "Souvenir gelas kaca + kotak kayu ukir",
    dueDate: "2026-08-10",
    vendor: "Souvenir Unik",
    payments: [],
  },
  {
    id: "bgt-13",
    category: "transportasi",
    item: "Mobil Pengantin",
    estimatedCost: 3000000,
    actualCost: 0,
    paidAmount: 0,
    party: "bersama",
    status: "unpaid",
    notes: "Sewa mobil classic untuk akad + resepsi",
    dueDate: "2026-08-14",
    vendor: "Rental Mobil Bahagia",
    payments: [],
  },
];

const defaultGuests: Guest[] = [
  {
    id: "gst-1", name: "Ibu Sari Rahayu", phone: "081234567890", side: "pria", category: "keluarga_inti", rsvpStatus: "confirmed", plusOne: true, totalGuests: 3, invitationSent: true, notes: "Orang tua mempelai pria", address: "Jl. Merdeka No. 10, Jakarta", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
  {
    id: "gst-2", name: "Bapak Budi Santoso", phone: "081234567891", side: "pria", category: "keluarga_inti", rsvpStatus: "confirmed", plusOne: false, totalGuests: 1, invitationSent: true, notes: "Ayah mempelai pria", address: "Jl. Merdeka No. 10, Jakarta", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
  {
    id: "gst-3", name: "Ibu Dewi Lestari", phone: "081234567892", side: "wanita", category: "keluarga_inti", rsvpStatus: "confirmed", plusOne: true, totalGuests: 3, invitationSent: true, notes: "Orang tua mempelai wanita", address: "Jl. Sudirman No. 25, Bandung", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
  {
    id: "gst-4", name: "Bapak Adi Pratama", phone: "081234567893", side: "wanita", category: "keluarga_inti", rsvpStatus: "confirmed", plusOne: false, totalGuests: 1, invitationSent: true, notes: "Ayah mempelai wanita", address: "Jl. Sudirman No. 25, Bandung", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
  {
    id: "gst-5", name: "Andi Firmansyah", phone: "081234567894", side: "pria", category: "teman", rsvpStatus: "confirmed", plusOne: true, totalGuests: 2, invitationSent: true, notes: "Sahabat mempelai pria, jadi MC", address: "Jl. Diponegoro No. 5, Jakarta", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
  {
    id: "gst-6", name: "Rina Wijaya", phone: "081234567895", side: "wanita", category: "teman", rsvpStatus: "pending", plusOne: false, totalGuests: 1, invitationSent: true, notes: "Sahabat mempelai wanita", address: "Jl. Gatot Subroto No. 8, Bandung", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
  {
    id: "gst-7", name: "Bapak RT. Hendro", phone: "081234567896", side: "umum", category: "tetangga", rsvpStatus: "confirmed", plusOne: true, totalGuests: 2, invitationSent: true, notes: "Ketua RT, undangan perwakilan", address: "Jl. Merdeka No. 1, Jakarta", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
  {
    id: "gst-8", name: "Ibu Lurah Setyowati", phone: "081234567897", side: "umum", category: "undangan_vip", rsvpStatus: "pending", plusOne: false, totalGuests: 1, invitationSent: true, notes: "Lurah setempat, undangan VIP", address: "Kantor Kelurahan, Jakarta", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
  {
    id: "gst-9", name: "Doni Prasetyo", phone: "081234567898", side: "pria", category: "rekan_kerja", rsvpStatus: "declined", plusOne: false, totalGuests: 1, invitationSent: true, notes: "Rekan kerja, sedang luar kota", address: "Jl. Kuningan No. 12, Jakarta", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
  {
    id: "gst-10", name: "Tante Yuli", phone: "081234567899", side: "wanita", category: "saudara", rsvpStatus: "confirmed", plusOne: true, totalGuests: 4, invitationSent: true, notes: "Bibi dari mempelai wanita, bawa 3 anak", address: "Jl. Pemuda No. 7, Semarang", hasCheckedIn: false, checkedInAt: "", hasTakenSouvenir: false, hasSignedGuestBook: false,
  },
];

const defaultTasks: TimelineTask[] = [
  {
    id: "tsk-1",
    title: "Rapat Keluarga Besar",
    description: "Musyawarah keluarga untuk pembagian tugas dan biaya pernikahan",
    category: "rapat_keluarga",
    priority: "high",
    dueDate: "2026-05-01",
    completed: true,
    assignedTo: "Kedua keluarga",
    notes: "Sudah sepakat pembagian CPR:CPW = 60:40",
  },
  {
    id: "tsk-2",
    title: "Survey Gedung & Booking Venue",
    description: "Survey dan booking gedung untuk akad dan resepsi",
    category: "persiapan_umum",
    priority: "high",
    dueDate: "2026-05-15",
    completed: true,
    assignedTo: "Mempelai Pria & Wanita",
    notes: "Gedung Sasono Utomo sudah di-book",
  },
  {
    id: "tsk-3",
    title: "Meeting dengan Catering",
    description: "Rapat menu, jumlah pax, dan budget dengan vendor catering",
    category: "persiapan_umum",
    priority: "medium",
    dueDate: "2026-06-01",
    completed: false,
    assignedTo: "Ibu Sari & Ibu Dewi",
    notes: "Sudah ada 3 kandidat vendor",
  },
  {
    id: "tsk-4",
    title: "Persiapan Seserahan",
    description: "Belanja dan packing seserahan 6 box",
    category: "adat",
    priority: "high",
    dueDate: "2026-07-20",
    completed: false,
    assignedTo: "Mempelai Pria & Keluarga",
    notes: "List barang: alat sholat, parfum, makeup, tas, sepatu, kain batik",
  },
  {
    id: "tsk-5",
    title: "Kirim Undangan Cetak",
    description: "Distribusi undangan cetak ke tamu undangan",
    category: "undangan",
    priority: "high",
    dueDate: "2026-07-01",
    completed: false,
    assignedTo: "Kedua keluarga",
    notes: "300 undangan, sebar H-45",
  },
  {
    id: "tsk-6",
    title: "Fitting Busana Pengantin",
    description: "Sesi fitting baju adat dan gaun resepsi",
    category: "busana",
    priority: "medium",
    dueDate: "2026-07-15",
    completed: false,
    assignedTo: "Mempelai Wanita",
    notes: "Bawa aksesoris lengkap",
  },
  {
    id: "tsk-7",
    title: "Fitting Jas & Beskap",
    description: "Sesi fitting jas dan beskap adat Jawa",
    category: "busana",
    priority: "medium",
    dueDate: "2026-07-15",
    completed: false,
    assignedTo: "Mempelai Pria",
    notes: "Siapkan ukuran badan terbaru",
  },
  {
    id: "tsk-8",
    title: "Akad Nikah",
    description: "Prosesi akad nikah di gedung, dihadiri keluarga inti dan saksi",
    category: "akad",
    priority: "urgent",
    dueDate: "2026-08-15",
    completed: false,
    assignedTo: "Kedua mempelai",
    notes: "Jam 08.00 - 10.00 WIB, disusul resepsi",
  },
  {
    id: "tsk-9",
    title: "Resepsi Pernikahan",
    description: "Resepsi terbuka untuk seluruh tamu undangan",
    category: "resepsi",
    priority: "urgent",
    dueDate: "2026-08-15",
    completed: false,
    assignedTo: "Kedua keluarga",
    notes: "Jam 11.00 - 16.00 WIB, prasmanan 500 pax",
  },
  {
    id: "tsk-10",
    title: "Gladi Resik",
    description: "Latihan gabungan seluruh rangkaian acara",
    category: "h_min_1",
    priority: "urgent",
    dueDate: "2026-08-14",
    completed: false,
    assignedTo: "Semua pihak",
    notes: "Termasuk teknis MC, koreografi, dan tata cahaya",
  },
  {
    id: "tsk-11",
    title: "Siraman",
    description: "Prosesi siraman adat Jawa sehari sebelum akad",
    category: "adat",
    priority: "high",
    dueDate: "2026-08-14",
    completed: false,
    assignedTo: "Keluarga Wanita",
    notes: "Jam 09.00 - 11.00 WIB di rumah mempelai wanita",
  },
];

const defaultVendors: Vendor[] = [
  {
    id: "vdr-1",
    name: "Gedung Sasono Utomo",
    picName: "Pak Sasono",
    picPhone: "081234567890",
    category: "gedung",
    contractValue: 25000000,
    paidAmount: 12500000,
    bookingStatus: "dp",
    notes: "Paket Akad + Resepsi, sudah DP 50%",
    installments: [
      { id: "vinst-1-1", term: 1, label: "DP Booking", amount: 12500000, dueDate: "2026-05-01", status: "paid", paidAt: "2026-05-01", paidBy: "bersama" },
      { id: "vinst-1-2", term: 2, label: "Pelunasan", amount: 12500000, dueDate: "2026-08-01", status: "unpaid" },
    ],
    documents: [],
  },
  {
    id: "vdr-2",
    name: "Catering Aisha",
    picName: "Mba Aisha",
    picPhone: "081234567891",
    category: "katering",
    contractValue: 35000000,
    paidAmount: 0,
    bookingStatus: "belum_deal",
    notes: "Menu Nasi Kotak + Prasmanan, 500 porsi. Masih negosiasi harga.",
    installments: [
      { id: "vinst-2-1", term: 1, label: "DP 30%", amount: 10500000, dueDate: "2026-06-01", status: "unpaid" },
      { id: "vinst-2-2", term: 2, label: "Pelunasan", amount: 24500000, dueDate: "2026-08-01", status: "unpaid" },
    ],
    documents: [],
  },
  {
    id: "vdr-3",
    name: "Dekorasi Indah",
    picName: "Budi",
    picPhone: "081234567892",
    category: "dekorasi",
    contractValue: 15000000,
    paidAmount: 15000000,
    bookingStatus: "lunas",
    notes: "Dekorasi klasik tema emerald green. Sudah Lunas.",
    installments: [
      { id: "vinst-3-1", term: 1, label: "Pembayaran Penuh", amount: 15000000, dueDate: "2026-03-01", status: "paid", paidAt: "2026-03-01", paidBy: "bersama" },
    ],
    documents: [],
  },
  {
    id: "vdr-4",
    name: "MUA Rini",
    picName: "Rini",
    picPhone: "081234567893",
    category: "mua",
    contractValue: 4000000,
    paidAmount: 0,
    bookingStatus: "belum_deal",
    notes: "Makeup pengantin + rias ibu-ibu. Belum deal.",
    installments: [
      { id: "vinst-4-1", term: 1, label: "DP 50%", amount: 2000000, dueDate: "2026-07-01", status: "unpaid" },
      { id: "vinst-4-2", term: 2, label: "Pelunasan", amount: 2000000, dueDate: "2026-08-14", status: "unpaid" },
    ],
    documents: [],
  },
  {
    id: "vdr-5",
    name: "Butik Pengantin Ayu",
    picName: "Mba Ayu",
    picPhone: "081234567894",
    category: "busana",
    contractValue: 11500000,
    paidAmount: 7500000,
    bookingStatus: "dp",
    notes: "2 pasang baju adat + gaun resepsi + jas beskap. DP 2x termin.",
    installments: [
      { id: "vinst-5-1", term: 1, label: "DP Busana Wanita", amount: 4000000, dueDate: "2026-04-01", status: "paid", paidAt: "2026-04-01", paidBy: "cpw" },
      { id: "vinst-5-2", term: 2, label: "DP Busana Pria", amount: 3500000, dueDate: "2026-04-01", status: "paid", paidAt: "2026-04-01", paidBy: "cpr" },
      { id: "vinst-5-3", term: 3, label: "Pelunasan", amount: 4000000, dueDate: "2026-07-15", status: "unpaid" },
    ],
    documents: [],
  },
  {
    id: "vdr-6",
    name: "Visual Weddings",
    picName: "Doni",
    picPhone: "081234567895",
    category: "dokumentasi",
    contractValue: 12000000,
    paidAmount: 3000000,
    bookingStatus: "dp",
    notes: "Paket premium: 2 videografer + 2 fotografer + album. DP 25%.",
    installments: [
      { id: "vinst-6-1", term: 1, label: "DP 25%", amount: 3000000, dueDate: "2026-05-01", status: "paid", paidAt: "2026-05-01", paidBy: "bersama" },
      { id: "vinst-6-2", term: 2, label: "Pelunasan", amount: 9000000, dueDate: "2026-08-01", status: "unpaid" },
    ],
    documents: [],
  },
  {
    id: "vdr-7",
    name: "Hiburan Seni Budaya",
    picName: "Mas Joko",
    picPhone: "081234567896",
    category: "mc_hiburan",
    contractValue: 7000000,
    paidAmount: 0,
    bookingStatus: "belum_deal",
    notes: "MC profesional + organ tunggal + penyanyi. Menunggu konfirmasi.",
    installments: [
      { id: "vinst-7-1", term: 1, label: "DP 50%", amount: 3500000, dueDate: "2026-07-01", status: "unpaid" },
      { id: "vinst-7-2", term: 2, label: "Pelunasan", amount: 3500000, dueDate: "2026-08-14", status: "unpaid" },
    ],
    documents: [],
  },
  {
    id: "vdr-8",
    name: "Percetakan Cepat",
    picName: "Pak Handoko",
    picPhone: "081234567897",
    category: "undangan",
    contractValue: 3000000,
    paidAmount: 3000000,
    bookingStatus: "lunas",
    notes: "Undangan model French paper gold print, 300 pcs. Lunas.",
    installments: [
      { id: "vinst-8-1", term: 1, label: "Pembayaran Penuh", amount: 3000000, dueDate: "2026-06-01", status: "paid", paidAt: "2026-06-01", paidBy: "bersama" },
    ],
    documents: [],
  },
  {
    id: "vdr-9",
    name: "Souvenir Unik",
    picName: "Mba Dewi",
    picPhone: "081234567898",
    category: "souvenir",
    contractValue: 7500000,
    paidAmount: 2000000,
    bookingStatus: "dp",
    notes: "Souvenir gelas kaca + kotak kayu ukir. DP dibayar.",
    installments: [
      { id: "vinst-9-1", term: 1, label: "DP", amount: 2000000, dueDate: "2026-05-01", status: "paid", paidAt: "2026-05-01", paidBy: "bersama" },
      { id: "vinst-9-2", term: 2, label: "Pelunasan", amount: 5500000, dueDate: "2026-07-15", status: "unpaid" },
    ],
    documents: [],
  },
  {
    id: "vdr-10",
    name: "Rental Mobil Bahagia",
    picName: "Pak Agus",
    picPhone: "081234567899",
    category: "transportasi",
    contractValue: 3000000,
    paidAmount: 0,
    bookingStatus: "belum_deal",
    notes: "Sewa mobil classic untuk akad + resepsi. Belum deal.",
    installments: [
      { id: "vinst-10-1", term: 1, label: "DP 50%", amount: 1500000, dueDate: "2026-07-01", status: "unpaid" },
      { id: "vinst-10-2", term: 2, label: "Pelunasan", amount: 1500000, dueDate: "2026-08-14", status: "unpaid" },
    ],
    documents: [],
  },
];

export const useWeddingStore = create<WeddingState>()(
  persist(
    (set) => ({
      invitationQuota: 100,
      partyBudgets: defaultPartyBudgets,
      budgets: defaultBudgets,
      guests: defaultGuests,
      timelineTasks: defaultTasks,
      weddingDetails: defaultWeddingDetails,
      vendors: defaultVendors,

      setInvitationQuota: (quota) => set({ invitationQuota: quota }),

      setPartyBudget: (party, amount) =>
        set((state) => ({
          partyBudgets: state.partyBudgets.map((pb) =>
            pb.party === party ? { ...pb, allocatedAmount: amount } : pb
          ),
        })),

      addBudget: (budget) =>
        set((state) => ({ budgets: [...state.budgets, budget] })),

      updateBudget: (id, data) =>
        set((state) => ({
          budgets: state.budgets.map((b) =>
            b.id === id ? { ...b, ...data } : b
          ),
        })),

      removeBudget: (id) =>
        set((state) => ({
          budgets: state.budgets.filter((b) => b.id !== id),
        })),

      addGuest: (guest) =>
        set((state) => ({ guests: [...state.guests, guest] })),

      updateGuest: (id, data) =>
        set((state) => ({
          guests: state.guests.map((g) =>
            g.id === id ? { ...g, ...data } : g
          ),
        })),

      removeGuest: (id) =>
        set((state) => ({
          guests: state.guests.filter((g) => g.id !== id),
        })),

      checkInGuest: (id) =>
        set((state) => ({
          guests: state.guests.map((g) =>
            g.id === id
              ? { ...g, hasCheckedIn: !g.hasCheckedIn, checkedInAt: !g.hasCheckedIn ? new Date().toISOString() : "" }
              : g
          ),
        })),

      toggleSouvenir: (id) =>
        set((state) => ({
          guests: state.guests.map((g) =>
            g.id === id ? { ...g, hasTakenSouvenir: !g.hasTakenSouvenir } : g
          ),
        })),

      toggleGuestBook: (id) =>
        set((state) => ({
          guests: state.guests.map((g) =>
            g.id === id ? { ...g, hasSignedGuestBook: !g.hasSignedGuestBook } : g
          ),
        })),

      addTask: (task) =>
        set((state) => ({ timelineTasks: [...state.timelineTasks, task] })),

      updateTask: (id, data) =>
        set((state) => ({
          timelineTasks: state.timelineTasks.map((t) =>
            t.id === id ? { ...t, ...data } : t
          ),
        })),

      removeTask: (id) =>
        set((state) => ({
          timelineTasks: state.timelineTasks.filter((t) => t.id !== id),
        })),

      toggleTaskCompletion: (id) =>
        set((state) => ({
          timelineTasks: state.timelineTasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),

      updateWeddingDetails: (details) =>
        set((state) => ({
          weddingDetails: { ...state.weddingDetails, ...details },
        })),

      addVendor: (vendor) =>
        set((state) => ({ vendors: [...state.vendors, vendor] })),

      updateVendor: (id, data) =>
        set((state) => ({
          vendors: state.vendors.map((v) =>
            v.id === id ? { ...v, ...data } : v
          ),
        })),

      removeVendor: (id) =>
        set((state) => ({
          vendors: state.vendors.filter((v) => v.id !== id),
        })),

      payVendorInstallment: (vendorId, installmentId, paidBy) =>
        set((state) => {
          const vendor = state.vendors.find((v) => v.id === vendorId);
          if (!vendor) return state;

          const installment = vendor.installments.find(
            (i) => i.id === installmentId
          );
          if (!installment || installment.status === "paid") return state;

          const now = new Date().toISOString().split("T")[0];

          const updatedInstallments = vendor.installments.map((i) =>
            i.id === installmentId
              ? { ...i, status: "paid" as const, paidAt: now, paidBy }
              : i
          );

          const newPaidAmount = vendor.paidAmount + installment.amount;
          const allPaid = updatedInstallments.every((i) => i.status === "paid");
          const newBookingStatus: VendorBookingStatus = allPaid
            ? "lunas"
            : newPaidAmount > 0
              ? "dp"
              : "belum_deal";

          const updatedVendors = state.vendors.map((v) =>
            v.id === vendorId
              ? {
                  ...v,
                  paidAmount: newPaidAmount,
                  bookingStatus: newBookingStatus,
                  installments: updatedInstallments,
                }
              : v
          );

          const budgetEntry: Budget = {
            id: `bgt-${Date.now()}`,
            category: vendor.category,
            item: `${vendor.name} - ${installment.label}`,
            estimatedCost: installment.amount,
            actualCost: installment.amount,
            paidAmount: installment.amount,
            party: paidBy,
            status: "paid",
            notes: `Pembayaran termin ${installment.term} vendor ${vendor.name} dari dana ${paidBy}`,
            dueDate: installment.dueDate,
            vendor: vendor.name,
            payments: [
              {
                id: `pay-${Date.now()}`,
                amount: installment.amount,
                date: now,
              },
            ],
          };

          return {
            vendors: updatedVendors,
            budgets: [...state.budgets, budgetEntry],
          };
        }),

      resetAllData: () =>
        set({
          invitationQuota: 100,
          partyBudgets: defaultPartyBudgets,
          budgets: [],
          guests: [],
          timelineTasks: [],
          weddingDetails: defaultWeddingDetails,
          vendors: [],
        }),
    }),
    {
      name: "aturnikah-wedding",
    }
  )
);
