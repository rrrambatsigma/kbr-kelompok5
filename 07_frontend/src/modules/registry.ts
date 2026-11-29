import {
  Bug,
  CalendarRange,
  Microscope,
  ShieldCheck,
  Sprout,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

export type ModuleStatus = "ready" | "partial";

export interface AppModule {
  id: string;
  taskNo: number;
  label: string;
  shortLabel: string;
  path: string;
  icon: LucideIcon;
  description: string;
  status: ModuleStatus;
  statusNote?: string;
  available: boolean;
}

export const APP_MODULES: AppModule[] = [
  {
    id: "m1-diagnosis",
    taskNo: 1,
    label: "Diagnosis",
    shortLabel: "Diagnosis",
    path: "/diagnosis",
    icon: Stethoscope,
    description:
      "Identifikasi kemungkinan penyakit dari tanaman, varietas, fase, kondisi lingkungan, dan gejala.",
    status: "ready",
    available: true,
  },
  {
    id: "m2-identifikasi-patogen",
    taskNo: 2,
    label: "Identifikasi Patogen",
    shortLabel: "Patogen",
    path: "/identifikasi-patogen",
    icon: Bug,
    description: "Pilih penyakit untuk melihat patogen penyebabnya.",
    status: "ready",
    statusNote: "53/53 penyakit memiliki patogen",
    available: true,
  },
  {
    id: "m3-rekomendasi-varietas",
    taskNo: 3,
    label: "Rekomendasi Varietas",
    shortLabel: "Varietas",
    path: "/rekomendasi-varietas",
    icon: Sprout,
    description:
      "Cari varietas yang tahan atau rentan terhadap penyakit pada tanaman terpilih.",
    status: "partial",
    statusNote: "Hanya ketahanan penyakit; karakteristik belum tersedia",
    available: true,
  },
  {
    id: "m4-kerentanan-fase",
    taskNo: 4,
    label: "Kerentanan Fase",
    shortLabel: "Fase",
    path: "/kerentanan-fase",
    icon: CalendarRange,
    description:
      "Lihat penyakit yang berpotensi menyerang pada fase pertumbuhan tertentu.",
    status: "partial",
    statusNote: "Data fase baru sebagian (11/53 penyakit)",
    available: true,
  },
  {
    id: "m5-rekomendasi-pengendalian",
    taskNo: 5,
    label: "Rekomendasi Pengendalian",
    shortLabel: "Pengendalian",
    path: "/rekomendasi-pengendalian",
    icon: ShieldCheck,
    description: "Pilih penyakit untuk melihat metode pengendalian yang tercatat.",
    status: "ready",
    statusNote: "52/53 penyakit punya pengendalian; 13 aksi tanpa deskripsi",
    available: true,
  },
  {
    id: "m6-eksplorasi-patogen",
    taskNo: 6,
    label: "Eksplorasi Patogen",
    shortLabel: "Eksplorasi",
    path: "/eksplorasi-patogen",
    icon: Microscope,
    description:
      "Telusuri profil patogen, penyakit terkait, tanaman inang, dan gejalanya.",
    status: "ready",
    statusNote: "Modul segera hadir",
    available: false,
  },
];

export function getModule(id: string): AppModule | undefined {
  return APP_MODULES.find((module) => module.id === id);
}

export function moduleStatusLabel(module: AppModule): string {
  if (!module.available) {
    return "Segera";
  }
  return module.status === "ready" ? "Siap" : "Sebagian";
}
