import { useEffect } from "react";
import {
  BrowserRouter,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import { AuthProvider } from "./auth/AuthContext";
import { ImageLightboxProvider } from "./components/common/ImageLightbox";
import { AppShell } from "./layouts/AppShell";
import { PublicLayout } from "./layouts/PublicLayout";
import { DiagnosisProvider } from "./modules/m1-diagnosis/DiagnosisContext";
import { DiagnosisPage } from "./modules/m1-diagnosis/DiagnosisPage";
import { DiagnosisResultPage } from "./modules/m1-diagnosis/DiagnosisResultPage";
import { IdentifikasiPatogenPage } from "./modules/m2-identifikasi-patogen/IdentifikasiPatogenPage";
import { IdentifikasiPatogenResultPage } from "./modules/m2-identifikasi-patogen/IdentifikasiPatogenResultPage";
import { RekomendasiVarietasPage } from "./modules/m3-rekomendasi-varietas/RekomendasiVarietasPage";
import { RekomendasiVarietasResultPage } from "./modules/m3-rekomendasi-varietas/RekomendasiVarietasResultPage";
import { KerentananFasePage } from "./modules/m4-kerentanan-fase/KerentananFasePage";
import { KerentananFaseResultPage } from "./modules/m4-kerentanan-fase/KerentananFaseResultPage";
import { RekomendasiPengendalianPage } from "./modules/m5-rekomendasi-pengendalian/RekomendasiPengendalianPage";
import { RekomendasiPengendalianResultPage } from "./modules/m5-rekomendasi-pengendalian/RekomendasiPengendalianResultPage";
import { AccountPage } from "./pages/AccountPage";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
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
      <AuthProvider>
        <ImageLightboxProvider>
          <ScrollToTop />
          <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="masuk" element={<LoginPage />} />
          <Route path="daftar" element={<RegisterPage />} />
          <Route path="akun" element={<AccountPage />} />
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
            path="identifikasi-patogen/result"
            element={<IdentifikasiPatogenResultPage />}
          />
          <Route
            path="rekomendasi-varietas"
            element={<RekomendasiVarietasPage />}
          />
          <Route
            path="rekomendasi-varietas/result"
            element={<RekomendasiVarietasResultPage />}
          />
          <Route
            path="kerentanan-fase"
            element={<KerentananFasePage />}
          />
          <Route
            path="kerentanan-fase/result"
            element={<KerentananFaseResultPage />}
          />
          <Route
            path="rekomendasi-pengendalian"
            element={<RekomendasiPengendalianPage />}
          />
          <Route
            path="rekomendasi-pengendalian/result"
            element={<RekomendasiPengendalianResultPage />}
          />
          <Route element={<M1Layout />}>
            <Route path="diagnosis" element={<DiagnosisPage />} />
            <Route path="diagnosis/result" element={<DiagnosisResultPage />} />
          </Route>
        </Route>
        </Routes>
        </ImageLightboxProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
