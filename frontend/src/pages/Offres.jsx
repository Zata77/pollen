import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Topbar from "../components/Topbar";
import Spinner from "../components/Spinner";
import Badge from "../components/Badge";
import Toast from "../components/Toast";
import { offres as offresApi } from "../api/endpoints";
import { formatPrix, formatNombre, formatDate, SOURCES, STATUTS } from "../utils/format";

export default function Offres() {
  const navigate = useNavigate();
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recherche, setRecherche] = useState("");
  const [selection, setSelection] = useState([]);
  const [toast, setToast] = useState(null);

  const charger = () => {
    setLoading(true);
    offresApi.lister().then(setOffres).finally(() => setLoading(false));
  };

  useEffect(() => { charger(); }, []);

  const offresFiltrees = useMemo(() => {
    if (!recherche) return offres;
    const r = recherche.toLowerCase();
    return offres.filter(
      (o) =>
        o.nom.toLowerCase().includes(r) ||
        o.reference_unique.toLowerCase().includes(r) ||
        (o.ville || "").toLowerCase().includes(r) ||
        (o.quartier || "").toLowerCase().includes(r) ||
        (o.nom_contact || "").toLowerCase().includes(r)
    );
  }, [offres, recherche]);

  const toggleSelection = (id) => {
    setSelection((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const supprimer = async (id) => {
    if (!confirm("Supprimer définitivement cette offre ?")) return;
    try {
      await offresApi.supprimer(id);
      setToast({ type: "success", message: "Offre supprimée." });
      charger();
    } catch {
      setToast({ type: "error", message: "Erreur lors de la suppression." });
    }
  };

  const lancerComparaison = () => {
    if (selection.length < 2) {
      setToast({ type: "error", message: "Sélectionnez au moins 2 offres à comparer." });
      return;
    }
    if (selection.length > 4) {
      setToast({ type: "error", message: "Maximum 4 offres en comparaison." });
      return;
    }
    navigate("/comparaison", { state: { offre_ids: selection } });
  };

  return (
    <>
      <Topbar
        title="Répertoire des offres"
        subtitle={`${offresFiltrees.length} offre(s)`}
        action={
          <div className="flex gap-2">
            {selection.length >= 2 && (
              <button onClick={lancerComparaison} className="btn-olive">
                ⚖️ Comparer ({selection.length})
              </button>
            )}
            <Link to="/offres/nouvelle" className="btn-primary">
              ➕ Ajouter une offre
            </Link>
          </div>
        }
      />

      <div className="p-6 space-y-4">
        {/* Recherche rapide */}
        <div className="card p-4">
          <input
            type="text"
            placeholder="🔍 Rechercher par référence, nom, ville, contact…"
            className="input"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>

        {loading ? (
          <Spinner />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-bg border-b border-border">
                <tr className="text-left text-xs font-semibold text-muted uppercase">
                  <th className="px-4 py-3"></th>
                  <th className="px-4 py-3">Référence</th>
                  <th className="px-4 py-3">Nom</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3 text-right">Prix</th>
                  <th className="px-4 py-3 text-right">Surface</th>
                  <th className="px-4 py-3 text-right">DH/m²</th>
                  <th className="px-4 py-3">Localisation</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {offresFiltrees.length === 0 ? (
                  <tr>
                    <td colSpan="12" className="text-center py-12 text-muted">
                      Aucune offre trouvée.
                    </td>
                  </tr>
                ) : (
                  offresFiltrees.map((o) => {
                    const statut = STATUTS[o.statut] || { label: o.statut, couleur: "bg-gray-100 text-gray-700" };
                    const isSelected = selection.includes(o.id);
                    return (
                      <tr
                        key={o.id}
                        className={`border-b border-border hover:bg-bg/50 ${isSelected ? "bg-primary/5" : ""}`}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelection(o.id)}
                            className="w-4 h-4 accent-primary cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-muted">
                          {o.reference_unique}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            to={`/offres/${o.id}`}
                            className="font-medium text-darktext hover:text-primary"
                          >
                            {o.nom}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <Badge color={o.source === "client_direct" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"}>
                            {SOURCES[o.source]}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-darktext">
                          <div>{o.nom_contact || "—"}</div>
                          <div className="text-xs text-muted">{o.telephone_contact || ""}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-darktext">
                          {formatPrix(o.prix)}
                        </td>
                        <td className="px-4 py-3 text-right text-darktext">
                          {formatNombre(o.surface)} m²
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-olive">
                          {formatNombre(o.prix_m2)}
                        </td>
                        <td className="px-4 py-3 text-darktext">
                          {o.quartier ? `${o.quartier}, ` : ""}{o.ville || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <Badge color={statut.couleur}>{statut.label}</Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted">
                          {formatDate(o.date_enregistrement)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <Link
                              to={`/offres/${o.id}/modifier`}
                              className="text-xs text-olive hover:underline"
                              title="Modifier"
                            >
                              ✏️
                            </Link>
                            <button
                              onClick={() => supprimer(o.id)}
                              className="text-xs text-danger hover:underline"
                              title="Supprimer"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}
