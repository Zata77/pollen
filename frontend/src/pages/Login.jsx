import { useState } from "react";
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../utils/AuthContext";

export default function Login() {
  const { user, login, loading } = useAuth();
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  if (user) {
    return <Navigate to={location.state?.from?.pathname || "/"} replace />;
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    const res = await login(identifiant, motDePasse);
    if (res.ok) {
      navigate("/", { replace: true });
    } else {
      setErreur(res.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <img
            src="/pollen-logo.png"
            alt="Logo Pollen"
            className="w-32 h-32 mx-auto object-contain drop-shadow-lg mb-4"
          />
          <h1 className="text-2xl font-bold text-darktext">Pollen</h1>
          <p className="text-sm text-muted mt-1">Gestion des offres immobilieres</p>
        </div>

        <div className="card p-8">
          <h2 className="text-lg font-semibold text-darktext mb-1">Connexion</h2>
          <p className="text-sm text-muted mb-6">Espace administrateur - Les Jardins des Orangers</p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="label">Identifiant ou email</label>
              <input
                type="text"
                className="input"
                value={identifiant}
                onChange={(e) => setIdentifiant(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label className="label">Mot de passe</label>
              <input
                type="password"
                className="input"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                placeholder="********"
                autoComplete="current-password"
                required
              />
            </div>

            {erreur && (
              <div className="bg-red-50 border border-red-200 text-danger text-sm rounded-lg px-3 py-2">
                {erreur}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-border text-xs text-muted">
            <p className="font-medium mb-1">Comptes de test :</p>
            <p>• admin / admin123</p>
            <p>• sara / sara123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
