/**
 * Contexte d'authentification.
 * Garde l'utilisateur courant en mémoire et en localStorage.
 */
import { createContext, useContext, useEffect, useState } from "react";
import { auth as authApi } from "../api/endpoints";
import { setToken, clearToken, getToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("pollen_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);

  // Vérifier que le token est toujours valide au démarrage
  useEffect(() => {
    if (getToken() && !user) {
      authApi.me().then(setUser).catch(() => {
        clearToken();
        setUser(null);
      });
    }
  }, []); // eslint-disable-line

  const login = async (loginVal, mdp) => {
    setLoading(true);
    try {
      const res = await authApi.login(loginVal, mdp);
      setToken(res.access_token);
      localStorage.setItem("pollen_user", JSON.stringify(res.utilisateur));
      setUser(res.utilisateur);
      return { ok: true };
    } catch (e) {
      const message = e.response?.data?.detail || "Erreur de connexion.";
      return { ok: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {}
    clearToken();
    localStorage.removeItem("pollen_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
