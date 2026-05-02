import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Topbar from "../components/Topbar";
import Spinner from "../components/Spinner";
import OffreCard from "../components/OffreCard";
import { offres as offresApi } from "../api/endpoints";
import { formatDate } from "../utils/format";

const initial = {
  budget_max: "",
  surface_min: "",
  surface_max: "",
  ville: "",
  quartier: "",
  source: "",
  statut: "",
};

export default function Filtrage() {
  const location = useLocation();
  const [filtres, setFiltres] = useState({ ...initial, ...(location.state || {}) });
  const [resultats, setResultats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historique, setHistorique] = useState([]);
  const [vue, setVue] = useState("cartes"); // "cartes" | "tableau"

  useEffect(() => {
    offresApi.filtresRecents().then(setHistorique);
  }, []);

  // Lance le filtrage initial si on arrive avec un préfiltrage
  useEffect(() => {
    if (location.state) appliquer();
  }, []); // eslint-disable-line

  const appliquer = async () => {
    setLoading(true);
    const payload = {};
    Object.keys(filtres).forEach((k) => {
      if (filtres[k] !== "" && filtres[k] != null) {
        payload[k] = ["budget_max", "surface_min", "surface_max"].includes(k)
          ? Number(filtres[k])
          : filtres[k];
      }
    });
    try {
      const data = await offresApi.filtrer(payload);
      setResultats(data);
      offresApi.filtresRecents().then(setHistorique);
    } finally {
      setLoading(false);
    }
  };

  const reinitialiser = () => {
    setFiltres(initial);
    setResultats([]);
  };

  const reutiliser = (h) => {
    setFiltres({
      budget_max: h.budget_max ?? "",
      surface_min: h.surface_min ?? "",
      surface_max: h.surface_max ?? "",
      ville: h.localisation || "",
      quartier: "",
      source: h.source || "",
      statut: "",
    });
  };

  const onChange = (e) => setFiltres({ ...filtres, [e.target.name]: e.target.value });

  return (
    <>
      <Topbar
        title="Filtrage avancé"
        subtitle="Combinez les critères pour trouver les offres pertinentes"
      />

      <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar filtres */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card p-5 space-y-3">
            <h3 className="font-semibold text-darktext mb-2">Critères</h3>

            <div>
              <label className="label">Budget max (DH)</label>
              <input
                type="number"
                name="budget_max"
                value={filtres.budget_max}
                onChange={onChange}
                className="input"
                placeholder="5 000 000"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">Surface min (m²)</label>
                <input
                  type="number"
                  name="surface_min"
                  value={filtres.surface_min}
                  onChange={onChange}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Surface max (m²)</label>
                <input
                  type="number"
                  name="surface_max"
                  value={filtres.surface_max}
                  onChange={onChange}
                  className="input"
                />
              </div>
            </div>
            <div>
              <label className="label">Ville</label>
              <input
                name="ville"
                value={filtres.ville}
                onChange={onChange}
                className="input"
                placeholder="Marrakech"
              />
            </div>
            <div>
              <label className="label">Quartier</label>
              <input
                name="quartier"
                value={filtres.quartier}
                onChange={onChange}
                className="input"
                placeholder="Targa"
              />
            </div>
            <div>
              <label className="label">Source</label>
              <select name="source" value={filtres.source} onChange={onChange} className="input">
                <option value="">Toutes</option>
                <option value="client_direct">Client direct</option>
                <option value="courtier">Courtier</option>
              </select>
            </div>
            <div>
              <label className="label">Statut</label>
              <select name="statut" value={filtres.statut} onChange={onChange} className="input">
                <option value="">Tous</option>
                <option value="NOUVELLE">Nouvelle</option>
                <option value="ACTIVE">Active</option>
                <option value="FILTREE">Filtrée</option>
                <option value="COMPAREE">Comparée</option>
                <option value="VERDICT_RENDU">Verdict rendu</option>
                <option value="ARCHIVEE">Archivée</option>
              </select>
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={appliquer} className="btn-primary flex-1">🔍 Appliquer</button>
              <button onClick={reinitialiser} className="btn-ghost">Réinitialiser</button>
            </div>
          </div>

          {/* Historique */}
          {historique.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-darktext mb-3 text-sm">Filtres récents</h3>
              <div className="space-y-2">
                {historique.slice(0, 5).map((h) => (
                  <button
                    key={h.id}
                    onClick={() => reutiliser(h)}
                    className="w-full text-left text-xs p-2 rounded-lg hover:bg-bg border border-border"
                  >
                    <div className="text-darktext font-medium">
                      {h.localisation || "Toute zone"} · {h.source || "toutes sources"}
                    </div>
                    <div className="text-muted">
                      {h.budget_max ? `≤ ${h.budget_max.toLocaleString("fr-FR")} DH` : "—"} ·{" "}
                      {formatDate(h.date_utilisation)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Résultats */}
        <div className="lg:col-span-3">
          <div className="card p-4 mb-4 flex items-center justify-between">
            <div className="text-sm text-darktext font-medium">
              {loading ? "Recherche…" : `${resultats.length} offre(s) trouvée(s)`}
            </div>
            <div className="flex gap-1 bg-bg rounded-lg p-1">
              <button
                onClick={() => setVue("cartes")}
                className={`px-3 py-1 rounded text-xs font-medium ${
                  vue === "cartes" ? "bg-white shadow-sm text-darktext" : "text-muted"
                }`}
              >
                Cartes
              </button>
              <button
                onClick={() => setVue("tableau")}
                className={`px-3 py-1 rounded text-xs font-medium ${
                  vue === "tableau" ? "bg-white shadow-sm text-darktext" : "text-muted"
                }`}
              >
                Tableau
              </button>
            </div>
          </div>

          {loading ? (
            <Spinner />
          ) : resultats.length === 0 ? (
            <div className="card p-12 text-center text-muted">
              Aucun résultat — appliquez des filtres ou cliquez sur 🔍 Appliquer.
            </div>
          ) : vue === "cartes" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resultats.map((o) => (
                <OffreCard key={o.id} offre={o} />
              ))}
            </div>
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-bg border-b border-border">
                  <tr className="text-left text-xs text-muted uppercase">
                    <th className="px-4 py-2">Référence</th>
                    <th className="px-4 py-2">Nom</th>
                    <th className="px-4 py-2 text-right">Prix</th>
                    <th className="px-4 py-2 text-right">m²</th>
                    <th className="px-4 py-2 text-right">DH/m²</th>
                    <th className="px-4 py-2">Localisation</th>
                  </tr>
                </thead>
                <tbody>
                  {resultats.map((o) => (
                    <tr key={o.id} className="border-b border-border">
                      <td className="px-4 py-2 font-mono text-xs">{o.reference_unique}</td>
                      <td className="px-4 py-2">{o.nom}</td>
                      <td className="px-4 py-2 text-right">{o.prix.toLocaleString("fr-FR")}</td>
                      <td className="px-4 py-2 text-right">{o.surface}</td>
                      <td className="px-4 py-2 text-right text-olive font-semibold">
                        {Math.round(o.prix_m2)}
                      </td>
                      <td className="px-4 py-2">{o.quartier}, {o.ville}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
