import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./utils/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Offres from "./pages/Offres";
import OffreDetail from "./pages/OffreDetail";
import OffreForm from "./pages/OffreForm";
import Filtrage from "./pages/Filtrage";
import Carte from "./pages/Carte";
import Comparaison from "./pages/Comparaison";
import Parametres from "./pages/Parametres";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Routes publiques */}
        <Route path="/login" element={<Login />} />

        {/* Routes protégées */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/offres" element={<Offres />} />
          <Route path="/offres/nouvelle" element={<OffreForm />} />
          <Route path="/offres/:id" element={<OffreDetail />} />
          <Route path="/offres/:id/modifier" element={<OffreForm />} />
          <Route path="/filtrage" element={<Filtrage />} />
          <Route path="/carte" element={<Carte />} />
          <Route path="/comparaison" element={<Comparaison />} />
          <Route path="/parametres" element={<Parametres />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
