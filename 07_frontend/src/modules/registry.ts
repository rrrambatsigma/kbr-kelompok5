import {
  Bug,
  CalendarRange,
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
      "Identifikasi kemungkinan penyakit dari tanaman, varietas, fase tumbuh, dan gejala.",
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
      "Rekomendasi varietas beserta karakteristik berdasarkan tanaman, lingkungan, dan teknik budidaya.",
    status: "partial",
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
    available: true,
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
