import { NavLink } from "react-router-dom";
import { useAuth } from "../utils/AuthContext";

const items = [
  { to: "/", label: "Tableau de bord", icon: "📊", end: true },
  { to: "/offres", label: "Offres", icon: "📋" },
  { to: "/offres/nouvelle", label: "Ajouter une offre", icon: "➕" },
  { to: "/filtrage", label: "Filtrage", icon: "🔍" },
  { to: "/carte", label: "Carte", icon: "🗺️" },
  { to: "/comparaison", label: "Comparaison", icon: "⚖️" },
  { to: "/parametres", label: "Parametres", icon: "⚙️" },
];

export default function Sidebar() {
  const { logout, user } = useAuth();

  return (
    <aside className="w-64 bg-white border-r border-border flex flex-col h-screen sticky top-0">
      {/* Logo + nom */}
      <div className="px-6 py-5 border-b border-border">
        <div className="flex items-center gap-3">
          <img
            src="/pollen-logo.png"
            alt="Logo Pollen"
            className="w-10 h-10 object-contain"
          />
          <div>
            <div className="font-bold text-darktext leading-tight">Pollen</div>
            <div className="text-xs text-muted">Jardins des Orangers</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary/10 text-olive border-l-4 border-primary -ml-0.5 pl-2.5"
                  : "text-darktext hover:bg-bg"
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer : utilisateur + deconnexion */}
      <div className="border-t border-border p-3">
        <div className="px-3 py-2 mb-2">
          <div className="text-sm font-medium text-darktext">{user?.nom_complet}</div>
          <div className="text-xs text-muted">{user?.email}</div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-danger hover:bg-red-50"
        >
          <span className="text-lg">🚪</span>
          <span>Deconnexion</span>
        </button>
      </div>
    </aside>
  );
}
