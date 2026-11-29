import { useEffect } from "react";
import {
  BrowserRouter,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import { AppShell } from "./layouts/AppShell";
import { PublicLayout } from "./layouts/PublicLayout";
import { DiagnosisProvider } from "./modules/m1-diagnosis/DiagnosisContext";
import { DiagnosisPage } from "./modules/m1-diagnosis/DiagnosisPage";
import { DiagnosisResultPage } from "./modules/m1-diagnosis/DiagnosisResultPage";
import { IdentifikasiPatogenPage } from "./modules/m2-identifikasi-patogen/IdentifikasiPatogenPage";
import { RekomendasiVarietasPage } from "./modules/m3-rekomendasi-varietas/RekomendasiVarietasPage";
import { KerentananFasePage } from "./modules/m4-kerentanan-fase/KerentananFasePage";
import { RekomendasiPengendalianPage } from "./modules/m5-rekomendasi-pengendalian/RekomendasiPengendalianPage";
import { DiseaseDetailPage } from "./pages/DiseaseDetailPage";
import { HomePage } from "./pages/HomePage";
import { KnowledgeBasePage } from "./pages/KnowledgeBasePage";
import { ModulHubPage } from "./pages/ModulHubPage";
import { NotFoundPage } from "./pages/NotFoundPage";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash !== "") {
      const target = document.querySelector(hash);
      if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}

function M1Layout() {
  return (
    <DiagnosisProvider>
      <Outlet />
    </DiagnosisProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="knowledge-base" element={<KnowledgeBasePage />} />
          <Route path="knowledge-base/:id" element={<DiseaseDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<AppShell />}>
          <Route path="modul" element={<ModulHubPage />} />
          <Route
            path="identifikasi-patogen"
            element={<IdentifikasiPatogenPage />}
          />
          <Route
            path="rekomendasi-varietas"
            element={<RekomendasiVarietasPage />}
          />
          <Route
            path="kerentanan-fase"
            element={<KerentananFasePage />}
          />
          <Route
            path="rekomendasi-pengendalian"
            element={<RekomendasiPengendalianPage />}
          />
          <Route element={<M1Layout />}>
            <Route path="diagnosis" element={<DiagnosisPage />} />
            <Route path="diagnosis/result" element={<DiagnosisResultPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
