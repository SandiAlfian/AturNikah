export type BudgetParty = "cpr" | "cpw" | "bersama";

export type BudgetStatus = "paid" | "unpaid" | "partial";

export interface PartyBudget {
  party: BudgetParty;
  allocatedAmount: number;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  date: string;
}

export type BudgetCategory =
  | "gedung"
  | "katering"
  | "dekorasi"
  | "dokumentasi"
  | "busana"
  | "mua"
  | "mahar"
  | "seserahan"
  | "undangan"
  | "souvenir"
  | "mc_hiburan"
  | "transportasi"
  | "akomodasi"
  | "lainnya";

export interface Budget {
  id: string;
  category: BudgetCategory;
  item: string;
  estimatedCost: number;
  actualCost: number;
  paidAmount: number;
  party: BudgetParty;
  status: BudgetStatus;
  notes: string;
  dueDate: string;
  vendor: string;
  payments: PaymentRecord[];
}

export type GuestSide = "pria" | "wanita" | "umum";

export type RsvpStatus = "pending" | "confirmed" | "declined";

export type GuestCategory =
  | "keluarga_inti"
  | "saudara"
  | "teman"
  | "rekan_kerja"
  | "tetangga"
  | "undangan_vip"
  | "lainnya";

export interface Guest {
  id: string;
  name: string;
  phone: string;
  side: GuestSide;
  category: GuestCategory;
  rsvpStatus: RsvpStatus;
  plusOne: boolean;
  totalGuests: number;
  invitationSent: boolean;
  notes: string;
  address: string;
  hasCheckedIn: boolean;
  checkedInAt: string;
  hasTakenSouvenir: boolean;
  hasSignedGuestBook: boolean;
}

export type TaskCategory =
  | "akad"
  | "resepsi"
  | "adat"
  | "agama"
  | "busana"
  | "undangan"
  | "rapat_keluarga"
  | "dokumentasi"
  | "persiapan_umum"
  | "h_min_1"
  | "lainnya";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface TimelineTask {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string;
  completed: boolean;
  assignedTo: string;
  notes: string;
}

export type SourceDana = BudgetParty;

export type VendorBookingStatus = "belum_deal" | "dp" | "lunas";

export interface VendorInstallment {
  id: string;
  term: number;
  label: string;
  amount: number;
  dueDate: string;
  status: "unpaid" | "paid";
  paidAt?: string;
  paidBy?: SourceDana;
}

export interface Vendor {
  id: string;
  name: string;
  picName: string;
  picPhone: string;
  category: BudgetCategory;
  contractValue: number;
  paidAmount: number;
  bookingStatus: VendorBookingStatus;
  notes: string;
  installments: VendorInstallment[];
  documents: string[];
}
