"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useWeddingStore } from "@/store/useWeddingStore";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  List,
  X,
  AlertCircle,
  CheckCircle2,
  Plus,
  Pencil,
  Trash2,
  CalendarClock,
  CheckCheck,
} from "lucide-react";
import { formatDate } from "@/lib/format";
import type { TimelineTask, TaskCategory, TaskPriority } from "@/types/wedding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const CATEGORY_LABELS: Record<TaskCategory, string> = {
  akad: "Akad",
  resepsi: "Resepsi",
  adat: "Adat",
  agama: "Agama",
  busana: "Busana",
  undangan: "Undangan",
  rapat_keluarga: "Rapat Keluarga",
  dokumentasi: "Dokumentasi",
  persiapan_umum: "Persiapan Umum",
  h_min_1: "H-1",
  lainnya: "Lainnya",
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
  urgent: "Urgent",
};

function isOverdue(dateStr: string) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return new Date(dateStr) < today;
}

const PRIORITY_COLOR: Record<string, string> = {
  urgent: "text-red-500",
  high: "text-amber-500",
  medium: "text-blue-400",
  low: "text-muted-foreground",
};

function getMonthGrid(year: number, month: number) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  return { daysInMonth, offset };
}

function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function isToday(year: number, month: number, day: number) {
  const now = new Date();
  return (
    now.getFullYear() === year &&
    now.getMonth() === month &&
    now.getDate() === day
  );
}

const defaultFormData = {
  title: "",
  description: "",
  category: "persiapan_umum" as TaskCategory,
  priority: "medium" as TaskPriority,
  dueDate: "",
  assignedTo: "",
  notes: "",
};

interface TaskFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: typeof defaultFormData) => void;
  initialData?: typeof defaultFormData;
  mode: "create" | "edit";
}

function TaskFormModal({
  open,
  onOpenChange,
  onSave,
  initialData,
  mode,
}: TaskFormModalProps) {
  const [form, setForm] = useState(initialData ?? defaultFormData);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (!form.category) return;
    if (!form.priority) return;
    if (!form.dueDate) return;
    if (!form.assignedTo.trim()) return;
    onSave(form);
    onOpenChange(false);
  };

  const update = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K]
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Tambah Tugas Baru" : "Edit Tugas"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Isi detail tugas untuk ditambahkan ke jadwal pernikahan"
              : "Ubah detail tugas yang sudah ada"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Judul Tugas <span className="text-red-400">*</span>
            </label>
            <Input
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="Contoh: Fitting Baju di MUA"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Deskripsi
            </label>
            <Textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Deskripsi singkat tentang tugas ini"
              rows={2}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Kategori <span className="text-red-400">*</span>
              </label>
              <Select
                value={form.category}
                onValueChange={(v) => update("category", v as TaskCategory)}
                required
              >
                <SelectTrigger className="w-full">
                  {form.category ? (
                    <span>{CATEGORY_LABELS[form.category]}</span>
                  ) : (
                    <SelectValue placeholder="Pilih kategori" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CATEGORY_LABELS) as TaskCategory[]).map(
                    (cat) => (
                      <SelectItem key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Prioritas <span className="text-red-400">*</span>
              </label>
              <Select
                value={form.priority}
                onValueChange={(v) => update("priority", v as TaskPriority)}
                required
              >
                <SelectTrigger className="w-full">
                  {form.priority ? (
                    <span>{PRIORITY_LABELS[form.priority]}</span>
                  ) : (
                    <SelectValue placeholder="Pilih prioritas" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(PRIORITY_LABELS) as TaskPriority[]).map(
                    (p) => (
                      <SelectItem key={p} value={p}>
                        {PRIORITY_LABELS[p]}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Tanggal <span className="text-red-400">*</span>
              </label>
              <Input
                type="date"
                value={form.dueDate}
                onChange={(e) => update("dueDate", e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Penanggung Jawab <span className="text-red-400">*</span>
              </label>
              <Input
                value={form.assignedTo}
                onChange={(e) => update("assignedTo", e.target.value)}
                placeholder="Nama orang/keluarga"
                required
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Catatan
            </label>
            <Textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Catatan tambahan..."
              rows={2}
            />
          </div>
          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={
                !form.title.trim() ||
                !form.category ||
                !form.priority ||
                !form.dueDate ||
                !form.assignedTo.trim()
              }
            >
              {mode === "create" ? "Simpan Tugas" : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface DeleteConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  taskTitle: string;
}

function DeleteConfirmModal({
  open,
  onOpenChange,
  onConfirm,
  taskTitle,
}: DeleteConfirmModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Hapus Tugas</DialogTitle>
          <DialogDescription>
            Yakin ingin menghapus tugas{" "}
            <span className="font-medium text-foreground">&ldquo;{taskTitle}&rdquo;</span>?
            Tindakan ini tidak bisa dibatalkan.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            Hapus
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function JadwalPage() {
  const {
    timelineTasks,
    addTask,
    updateTask,
    removeTask,
    toggleTaskCompletion,
  } = useWeddingStore();

  const [viewMode, setViewMode] = useState<"timeline" | "calendar">("calendar");
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [popoverPos, setPopoverPos] = useState({ x: 0, y: 0 });
  const popoverRef = useRef<HTMLDivElement>(null);

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editData, setEditData] = useState<typeof defaultFormData | undefined>(
    undefined
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [formKey, setFormKey] = useState(0);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const { daysInMonth, offset } = getMonthGrid(year, month);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, TimelineTask[]>();
    for (const task of timelineTasks) {
      const d = new Date(task.dueDate);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const key = task.dueDate;
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(task);
      }
    }
    return map;
  }, [timelineTasks, year, month]);

  const selectedTasks = selectedDate ? tasksByDate.get(selectedDate) ?? [] : [];

  const handlePrevMonth = useCallback(() => {
    setCurrentMonth(new Date(year, month - 1, 1));
    setSelectedDate(null);
  }, [year, month]);

  const handleNextMonth = useCallback(() => {
    setCurrentMonth(new Date(year, month + 1, 1));
    setSelectedDate(null);
  }, [year, month]);

  const handleDateClick = useCallback(
    (day: number, e: React.MouseEvent) => {
      const key = toDateKey(year, month, day);
      const tasks = tasksByDate.get(key);
      if (!tasks || tasks.length === 0) return;
      setSelectedDate(key);
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setPopoverPos({ x: rect.left + rect.width / 2, y: rect.bottom + 8 });
    },
    [year, month, tasksByDate]
  );

  const handleDateDoubleClick = useCallback(
    (day: number) => {
      const key = toDateKey(year, month, day);
      setEditData({ ...defaultFormData, dueDate: key });
      setFormMode("create");
      setFormOpen(true);
    },
    [year, month]
  );

  useEffect(() => {
    if (!selectedDate) return;
    const handler = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setSelectedDate(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [selectedDate]);

  const calendarCells = useMemo(() => {
    const cells: { day: number; empty: boolean }[] = [];
    for (let i = 0; i < offset; i++) {
      cells.push({ day: 0, empty: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, empty: false });
    }
    return cells;
  }, [offset, daysInMonth]);

  const sortedTimelineTasks = useMemo(() => {
    return [...timelineTasks].sort((a, b) => {
      const dateA = new Date(a.dueDate);
      const dateB = new Date(b.dueDate);
      return dateA.getTime() - dateB.getTime();
    });
  }, [timelineTasks]);

  const completedTasks = sortedTimelineTasks.filter((t) => t.completed);
  const pendingTasks = sortedTimelineTasks.filter((t) => !t.completed);

  const openCreateModal = useCallback(() => {
    setEditData(defaultFormData);
    setFormMode("create");
    setFormKey((k) => k + 1);
    setFormOpen(true);
  }, []);

  const openEditModal = useCallback(
    (task: TimelineTask) => {
      setEditData({
        title: task.title,
        description: task.description,
        category: task.category,
        priority: task.priority,
        dueDate: task.dueDate,
        assignedTo: task.assignedTo,
        notes: task.notes,
      });
      setFormMode("edit");
      setFormKey((k) => k + 1);
      setFormOpen(true);
    },
    []
  );

  const openDeleteModal = useCallback((task: TimelineTask) => {
    setDeleteTarget({ id: task.id, title: task.title });
    setDeleteOpen(true);
  }, []);

  const handleFormSave = useCallback(
    (data: typeof defaultFormData) => {
      if (formMode === "create") {
        addTask({
          id: `tsk-${Date.now()}`,
          title: data.title,
          description: data.description,
          category: data.category,
          priority: data.priority,
          dueDate: data.dueDate,
          completed: false,
          assignedTo: data.assignedTo,
          notes: data.notes,
        });
      } else {
        const currentId = timelineTasks.find(
          (t) =>
            t.title === editData?.title &&
            t.dueDate === editData?.dueDate &&
            t.category === editData?.category
        )?.id;
        if (currentId) {
          updateTask(currentId, data);
        }
      }
    },
    [formMode, timelineTasks, editData, addTask, updateTask]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Jadwal</h1>
          <p className="text-sm text-muted-foreground">
            Atur dan pantau agenda persiapan pernikahan
          </p>
        </div>
        <Button onClick={openCreateModal} className="gap-1.5">
          <Plus className="size-4" />
          <span className="hidden sm:inline">Tambah Tugas</span>
        </Button>
      </div>

      {/* View Switcher */}
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center rounded-lg bg-muted p-1">
          <button
            onClick={() => setViewMode("timeline")}
            className={cn(
              "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-200",
              viewMode === "timeline"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <List className="size-4" />
            <span className="hidden sm:inline">Linimasa</span>
          </button>
          <button
            onClick={() => setViewMode("calendar")}
            className={cn(
              "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-200",
              viewMode === "calendar"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Calendar className="size-4" />
            <span className="hidden sm:inline">Kalender</span>
          </button>
        </div>

        {viewMode === "timeline" && (
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-green-500" />
              <span className="hidden sm:inline">{completedTasks.length} Selesai</span>
              <span className="sm:hidden">{completedTasks.length}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <AlertCircle className="size-4 text-amber-500" />
              <span className="hidden sm:inline">{pendingTasks.length} Belum</span>
              <span className="sm:hidden">{pendingTasks.length}</span>
            </span>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "timeline" ? (
          <motion.div
            key="timeline"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-4"
          >
            {sortedTimelineTasks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed bg-card py-16"
              >
                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                  <Calendar className="size-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Belum ada tugas, klik &ldquo;Tambah Tugas&rdquo; untuk memulai
                </p>
                <Button onClick={openCreateModal} variant="outline" className="gap-1.5">
                  <Plus className="size-4" />
                  Buat Tugas Pertama
                </Button>
              </motion.div>
            ) : (
              <div className="space-y-2">
                {sortedTimelineTasks.map((task) => {
                  const overdue = !task.completed && isOverdue(task.dueDate);
                  return (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "group relative flex items-start gap-3 rounded-lg border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md",
                      overdue && "border-red-200 dark:border-red-900/30"
                    )}
                  >
                    <button
                      onClick={() => toggleTaskCompletion(task.id)}
                      className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200",
                        task.completed
                          ? "border-green-500 bg-green-500/10"
                          : overdue
                            ? "border-red-400 hover:border-red-500"
                            : "border-muted-foreground/30 hover:border-primary/50"
                      )}
                    >
                      {task.completed && (
                        <CheckCircle2 className="size-3.5 text-green-500" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "text-sm font-medium",
                            task.completed && "text-muted-foreground line-through",
                            overdue && "text-red-600 dark:text-red-400"
                          )}
                        >
                          {task.title}
                        </p>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {overdue && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-medium text-red-600 dark:bg-red-900/30 dark:text-red-400">
                              <AlertCircle className="size-3" />
                              Terlewat
                            </span>
                          )}
                          <span
                            className={cn(
                              "shrink-0 text-[10px] font-semibold uppercase tracking-wider",
                              PRIORITY_COLOR[task.priority]
                            )}
                          >
                            {task.priority}
                          </span>
                        </div>
                      </div>
                      {task.description && (
                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                          {task.description}
                        </p>
                      )}
                      <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">
                        <span>{formatDate(task.dueDate)}</span>
                        {task.assignedTo && (
                          <>
                            <span className="text-border">|</span>
                            <span>{task.assignedTo}</span>
                          </>
                        )}
                        {task.category && (
                          <>
                            <span className="text-border hidden sm:inline">|</span>
                            <span className="hidden sm:inline">
                              {CATEGORY_LABELS[task.category]}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Hover actions */}
                    <div className="absolute bottom-3 right-3 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        onClick={() => openEditModal(task)}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        title="Edit"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        onClick={() => openDeleteModal(task)}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                        title="Hapus"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="calendar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Calendar Header */}
            <div className="mb-4 flex items-center justify-between">
              <button
                onClick={handlePrevMonth}
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
              >
                <ChevronLeft className="size-5" />
              </button>
              <h2 className="text-base font-semibold">
                {MONTH_NAMES[month]} {year}
              </h2>
              <button
                onClick={handleNextMonth}
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>

            {/* Day Names */}
            <div className="mb-1 grid grid-cols-7 gap-px">
              {DAY_NAMES.map((name) => (
                <div
                  key={name}
                  className="py-2 text-center text-xs font-semibold text-muted-foreground"
                >
                  {name}
                </div>
              ))}
            </div>

            {/* Date Grid */}
            <div className="grid grid-cols-7 gap-px rounded-lg border bg-border overflow-hidden">
              {calendarCells.map((cell, idx) => {
                if (cell.empty) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="min-h-[64px] bg-card sm:min-h-[80px]"
                    />
                  );
                }
                const dateKey = toDateKey(year, month, cell.day);
                const tasks = tasksByDate.get(dateKey);
                const hasTasks = tasks && tasks.length > 0;
                const allDone = tasks?.every((t) => t.completed) ?? false;
                const todayMatch = isToday(year, month, cell.day);

                return (
                  <button
                    key={dateKey}
                    onClick={(e) => handleDateClick(cell.day, e)}
                    onDoubleClick={() => handleDateDoubleClick(cell.day)}
                    className={cn(
                      "group relative flex min-h-[64px] flex-col items-center gap-0.5 bg-card p-1.5 text-sm transition-colors sm:min-h-[80px] sm:p-2",
                      todayMatch && "ring-1 ring-inset ring-[#810B38]/40",
                      selectedDate === dateKey && "bg-muted",
                      hasTasks
                        ? "hover:bg-muted/70"
                        : "hover:bg-muted/30 cursor-pointer"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-xs font-medium sm:text-sm",
                        todayMatch && "bg-[#810B38] text-white"
                      )}
                    >
                      {cell.day}
                    </span>
                    {hasTasks ? (
                      <div className="mt-auto flex gap-1">
                        <span
                          className={cn(
                            "block size-1.5 rounded-full",
                            allDone ? "bg-green-500" : "bg-[#810B38]"
                          )}
                        />
                        {tasks!.length > 1 && (
                          <span
                            className={cn(
                              "block size-1.5 rounded-full",
                              allDone ? "bg-green-500" : "bg-[#810B38]/60"
                            )}
                          />
                        )}
                      </div>
                    ) : (
                      <div className="mt-auto flex h-1.5 items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                        <Plus className="size-3 text-muted-foreground" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Calendar Popover */}
            <AnimatePresence>
              {selectedDate && selectedTasks.length > 0 && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-40 bg-black/[0.07] backdrop-blur-[2px]"
                    onClick={() => setSelectedDate(null)}
                  />
                  <motion.div
                    ref={popoverRef}
                    initial={{ opacity: 0, scale: 0.95, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -4 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className={cn(
                      "fixed z-50 w-72 rounded-xl border bg-card/90 p-3 shadow-xl backdrop-blur-xl",
                      "sm:w-80"
                    )}
                    style={{
                      left: Math.min(
                        Math.max(popoverPos.x - 144, 12),
                        window.innerWidth - 304
                      ),
                      top: Math.min(popoverPos.y, window.innerHeight - 320),
                    }}
                  >
                    <div className="mb-2 flex items-center justify-between border-b pb-2">
                      <p className="text-sm font-semibold">{formatDate(selectedDate)}</p>
                      <div className="flex items-center gap-1">
                        {selectedTasks.some((t) => !t.completed) && (
                          <button
                            onClick={() => {
                              selectedTasks.forEach((t) => {
                                if (!t.completed) toggleTaskCompletion(t.id);
                              });
                            }}
                            className="flex size-5 items-center justify-center rounded text-green-600 hover:text-green-500"
                            title="Tandai semua selesai"
                          >
                            <CheckCheck className="size-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            const dayNum = Number(selectedDate.split("-")[2]);
                            handleDateDoubleClick(dayNum);
                            setSelectedDate(null);
                          }}
                          className="flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                          title="Tambah tugas"
                        >
                          <Plus className="size-3.5" />
                        </button>
                        <button
                          onClick={() => setSelectedDate(null)}
                          className="flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex max-h-56 flex-col gap-1.5 overflow-y-auto">
                      {selectedTasks.map((task) => {
                        const overdue = !task.completed && isOverdue(task.dueDate);
                        return (
                          <div
                            key={task.id}
                            className={cn(
                              "group flex items-start gap-2 rounded-lg p-2 transition-colors hover:bg-muted/60",
                              overdue && "border border-red-200/50 dark:border-red-900/20"
                            )}
                          >
                            <button
                              onClick={() => toggleTaskCompletion(task.id)}
                              className={cn(
                                "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                                task.completed
                                  ? "border-green-500 bg-green-500/10"
                                  : overdue
                                    ? "border-red-400 hover:border-red-500"
                                    : "border-muted-foreground/30 hover:border-primary/50"
                              )}
                            >
                              {task.completed && (
                                <CheckCircle2 className="size-3 text-green-500" />
                              )}
                            </button>
                            <div className="flex-1 min-w-0">
                              <p
                                className={cn(
                                  "text-xs font-medium",
                                  task.completed &&
                                    "text-muted-foreground line-through",
                                  overdue && "text-red-600 dark:text-red-400"
                                )}
                              >
                                {task.title}
                              </p>
                              {task.description && (
                                <p className="text-[11px] text-muted-foreground line-clamp-1">
                                  {task.description}
                                </p>
                              )}
                              {overdue && (
                                <div className="mt-1 flex gap-1.5">
                                  <span className="inline-flex items-center gap-0.5 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-medium text-red-600 dark:bg-red-900/30 dark:text-red-400">
                                    <AlertCircle className="size-3" />
                                    Terlewat
                                  </span>
                                  <button
                                    onClick={() => {
                                      setSelectedDate(null);
                                      openEditModal(task);
                                    }}
                                    className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 transition-colors hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-900/50"
                                  >
                                    <CalendarClock className="size-3" />
                                    Reschedule
                                  </button>
                                </div>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                              <button
                                onClick={() => {
                                  openEditModal(task);
                                  setSelectedDate(null);
                                }}
                                className="flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                              >
                                <Pencil className="size-3" />
                              </button>
                              <button
                                onClick={() => {
                                  openDeleteModal(task);
                                  setSelectedDate(null);
                                }}
                                className="flex size-5 items-center justify-center rounded text-muted-foreground hover:text-red-500"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Legend */}
            <div className="mt-3 flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#810B38]" />
                Belum selesai
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-green-500" />
                Selesai
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task Form Modal */}
      <TaskFormModal
        key={formKey}
        open={formOpen}
        onOpenChange={setFormOpen}
        onSave={handleFormSave}
        initialData={editData}
        mode={formMode}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={() => {
          if (deleteTarget) removeTask(deleteTarget.id);
        }}
        taskTitle={deleteTarget?.title ?? ""}
      />
    </div>
  );
}
