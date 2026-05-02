import Topbar from "../components/Topbar";
import { useAuth } from "../utils/AuthContext";
import { formatDate } from "../utils/format";

export default function Parametres() {
  const { user, logout } = useAuth();

  return (
    <>
      <Topbar title="Paramètres" subtitle="Configuration du compte et de l'application" />

      <div className="p-6 space-y-6 max-w-3xl">
        {/* Profil */}
        <div className="card p-5">
          <h3 className="font-semibold text-darktext mb-4">Compte connecté</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-muted">Nom complet</div>
              <div className="text-darktext font-medium">{user?.nom_complet}</div>
            </div>
            <div>
              <div className="text-xs text-muted">Identifiant</div>
              <div className="text-darktext font-medium font-mono">{user?.login}</div>
            </div>
            <div>
              <div className="text-xs text-muted">Email</div>
              <div className="text-darktext font-medium">{user?.email}</div>
            </div>
            <div>
              <div className="text-xs text-muted">Rôle</div>
              <div className="text-darktext font-medium capitalize">{user?.role}</div>
            </div>
            <div>
              <div className="text-xs text-muted">Dernière connexion</div>
              <div className="text-darktext font-medium">{formatDate(user?.derniere_connexion)}</div>
            </div>
          </div>
        </div>

        {/* À propos */}
        <div className="card p-5">
          <h3 className="font-semibold text-darktext mb-3">À propos de Pollen</h3>
          <div className="text-sm text-darktext space-y-2">
            <p>
              <span className="font-medium">Pollen</span> est une application de gestion centralisée des offres
              d'achat de terrains, développée pour <span className="font-medium">Les Jardins des Orangers</span>.
            </p>
            <p>
              Cette version <span className="font-mono bg-bg px-2 py-0.5 rounded">v1.0</span> propose les modules :
              authentification, tableau de bord, répertoire d'offres, filtrage avancé, carte GPS et comparaison intelligente
              avec calcul des indices IPM, ICP, IPG, IFS et IOG.
            </p>
          </div>
        </div>

        {/* Indices */}
        <div className="card p-5">
          <h3 className="font-semibold text-darktext mb-3">Indices de comparaison</h3>
          <div className="space-y-2 text-sm">
            <div><span className="font-mono font-bold text-olive">IPM</span> — Indice prix au m² (calcul brut)</div>
            <div><span className="font-mono font-bold text-olive">ICP</span> — Compétitivité prix (vs moyenne de la zone)</div>
            <div><span className="font-mono font-bold text-olive">IPG</span> — Pertinence géographique (zone, densité)</div>
            <div><span className="font-mono font-bold text-olive">IFS</span> — Fiabilité source (client direct &gt; courtier, pénalité d'ancienneté)</div>
            <div><span className="font-mono font-bold text-olive">IOG</span> — Indice global pondéré (40% ICP + 30% IPG + 20% IFS + 10% surface/prix par défaut)</div>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-darktext mb-3">Session</h3>
          <button onClick={logout} className="btn-danger">
            🚪 Se déconnecter
          </button>
        </div>
      </div>
    </>
  );
}
