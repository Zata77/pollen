import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import Topbar from "../components/Topbar";
import Spinner from "../components/Spinner";
import Badge from "../components/Badge";
import Toast from "../components/Toast";
import { offres as offresApi, comparaisons as compApi } from "../api/endpoints";
import { formatPrix, formatNombre, QUALIFICATIFS } from "../utils/format";

const CRITERES = [
  { id: "MEILLEUR_PRIX", label: "Meilleur prix" },
  { id: "MEILLEUR_RAPPORT_SURFACE_PRIX", label: "Meilleur rapport surface/prix" },
  { id: "MEILLEURE_LOCALISATION", label: "Meilleure localisation" },
  { id: "PONDERATION_PERSONNALISEE", label: "Pondération personnalisée" },
];

export default function Comparaison() {
  const location = useLocation();
  const [offres, setOffres] = useState([]);
  const [selection, setSelection] = useState(location.state?.offre_ids || []);
  const [critere, setCritere] = useState("PONDERATION_PERSONNALISEE");
  const [ponderation, setPonderation] = useState({ ICP: 40, IPG: 30, IFS: 20, SP: 10 });
  const [resultat, setResultat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detailOuvert, setDetailOuvert] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    offresApi.lister().then(setOffres);
  }, []);

  const toggle = (id) => {
    setSelection((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 4
        ? [...prev, id]
        : prev
    );
  };

  const lancer = async () => {
    if (selection.length < 2) {
      setToast({ type: "error", message: "Sélectionnez au moins 2 offres." });
      return;
    }
    setLoading(true);
    try {
      const customPond =
        critere === "PONDERATION_PERSONNALISEE"
          ? {
              ICP: ponderation.ICP / 100,
              IPG: ponderation.IPG / 100,
              IFS: ponderation.IFS / 100,
              SP: ponderation.SP / 100,
            }
          : null;
      const r = await compApi.comparer(selection, critere, customPond);
      setResultat(r);
    } catch (e) {
      setToast({ type: "error", message: e.response?.data?.detail || "Erreur." });
    } finally {
      setLoading(false);
    }
  };

  const exporter = () => {
    if (!resultat) return;
    const lignes = [
      ["Référence", "Nom", "Prix", "Surface", "Prix m²", "IPM", "ICP", "IPG", "IFS", "IOG", "Score", "Qualificatif"],
      ...resultat.classement.map((c) => [
        c.reference_unique, c.nom, c.prix, c.surface, c.prix_m2,
        c.ipm, c.icp, c.ipg, c.ifs, c.iog, c.score_global, c.qualificatif,
      ]),
    ];
    const csv = lignes.map((l) => l.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `comparaison-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Total pondération pour validation
  const totalPond = ponderation.ICP + ponderation.IPG + ponderation.IFS + ponderation.SP;

  return (
    <>
      <Topbar
        title="Comparaison intelligente"
        subtitle="Sélectionnez de 2 à 4 offres et choisissez un critère prioritaire"
      />

      <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Colonne 1 : sélection + paramètres */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card p-5">
            <h3 className="font-semibold text-darktext mb-3">Critère prioritaire</h3>
            <div className="space-y-2">
              {CRITERES.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="critere"
                    checked={critere === c.id}
                    onChange={() => setCritere(c.id)}
                    className="accent-primary"
                  />
                  <span className="text-darktext">{c.label}</span>
                </label>
              ))}
            </div>

            {critere === "PONDERATION_PERSONNALISEE" && (
              <div className="mt-4 pt-4 border-t border-border space-y-3">
                <p className="text-xs text-muted">Total : <span className={totalPond === 100 ? "text-success font-semibold" : "text-danger font-semibold"}>{totalPond}%</span></p>
                {[
                  { k: "ICP", l: "Compétitivité prix" },
                  { k: "IPG", l: "Pertinence géographique" },
                  { k: "IFS", l: "Fiabilité source" },
                  { k: "SP", l: "Surface / prix" },
                ].map(({ k, l }) => (
                  <div key={k}>
                    <label className="text-xs text-darktext flex justify-between">
                      <span>{l}</span>
                      <span className="font-mono">{ponderation[k]}%</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={ponderation[k]}
                      onChange={(e) =>
                        setPonderation({ ...ponderation, [k]: Number(e.target.value) })
                      }
                      className="w-full accent-primary"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5 max-h-[60vh] overflow-y-auto">
            <h3 className="font-semibold text-darktext mb-3">
              Offres ({selection.length}/4)
            </h3>
            <div className="space-y-2">
              {offres.map((o) => (
                <label
                  key={o.id}
                  className={`flex items-start gap-2 p-2 rounded-lg cursor-pointer text-sm ${
                    selection.includes(o.id) ? "bg-primary/10" : "hover:bg-bg"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selection.includes(o.id)}
                    onChange={() => toggle(o.id)}
                    disabled={!selection.includes(o.id) && selection.length >= 4}
                    className="accent-primary mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-darktext truncate">{o.nom}</div>
                    <div className="text-xs text-muted">
                      {formatPrix(o.prix)} · {o.ville}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={lancer}
            disabled={selection.length < 2 || loading}
            className="btn-primary w-full"
          >
            {loading ? "Analyse…" : `⚖️ Comparer (${selection.length})`}
          </button>
        </div>

        {/* Colonnes 2-4 : résultats */}
        <div className="lg:col-span-3 space-y-6">
          {loading && <Spinner message="Calcul des indices…" />}

          {!loading && !resultat && (
            <div className="card p-12 text-center text-muted">
              <div className="text-4xl mb-3">⚖️</div>
              <p>Sélectionnez les offres à comparer puis lancez l'analyse.</p>
              <p className="text-xs mt-2">L'application calcule IPM, ICP, IPG, IFS et IOG pour vous recommander la meilleure.</p>
            </div>
          )}

          {!loading && resultat && (
            <>
              {/* Verdict */}
              {(() => {
                const reco = resultat.classement[0];
                const qual = QUALIFICATIFS[reco.qualificatif] || {};
                return (
                  <div className="card p-6 border-l-4 border-success">
                    <div className="flex items-start gap-4">
                      <div className="text-4xl">🏆</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-lg text-darktext">
                            Offre recommandée : {reco.reference_unique}
                          </h3>
                          <Badge color={qual.couleur}>{qual.label}</Badge>
                        </div>
                        <p className="text-darktext mt-2">{resultat.justification}</p>
                        <div className="mt-4 flex gap-2 flex-wrap">
                          <Link
                            to={`/offres/${reco.offre_id}`}
                            className="btn-olive"
                          >
                            Voir l'offre →
                          </Link>
                          <button onClick={exporter} className="btn-ghost">
                            📥 Exporter CSV
                          </button>
                          <button
                            onClick={() => setDetailOuvert((v) => !v)}
                            className="btn-ghost"
                          >
                            {detailOuvert ? "Masquer" : "Voir"} le détail du calcul
                          </button>
                        </div>
                      </div>
                      <div className="text-center bg-success text-white rounded-xl px-6 py-4">
                        <div className="text-3xl font-bold">{reco.score_global.toFixed(1)}</div>
                        <div className="text-xs opacity-90">/ 100</div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Classement */}
              <div className="card p-5">
                <h3 className="font-semibold text-darktext mb-4">Classement</h3>
                <div className="space-y-3">
                  {resultat.classement.map((c, i) => {
                    const qual = QUALIFICATIFS[c.qualificatif] || {};
                    return (
                      <div
                        key={c.offre_id}
                        className={`p-4 rounded-lg border ${
                          i === 0 ? "border-success bg-success/5" : "border-border"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                              i === 0 ? "bg-success" : i === 1 ? "bg-primary" : "bg-muted"
                            }`}
                          >
                            #{i + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-xs text-muted">{c.reference_unique}</span>
                              <Badge color={qual.couleur}>{qual.label}</Badge>
                            </div>
                            <div className="font-medium text-darktext truncate">{c.nom}</div>
                            <div className="text-xs text-muted">
                              {formatPrix(c.prix)} · {formatNombre(c.surface)} m² · {formatNombre(c.prix_m2)} DH/m²
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-darktext">{c.score_global.toFixed(1)}</div>
                            <div className="text-xs text-muted">/ 100</div>
                          </div>
                        </div>

                        {detailOuvert && (
                          <div className="mt-4 pt-4 border-t border-border grid grid-cols-2 lg:grid-cols-5 gap-3 text-sm">
                            {[
                              { l: "IPM (DH/m²)", v: formatNombre(c.ipm) },
                              { l: "ICP — Prix", v: c.icp.toFixed(1), max: 100 },
                              { l: "IPG — Géo", v: c.ipg.toFixed(1), max: 100 },
                              { l: "IFS — Source", v: c.ifs.toFixed(1), max: 100 },
                              { l: "IOG — Global", v: c.iog.toFixed(1), max: 100 },
                            ].map((x, j) => (
                              <div key={j} className="bg-bg p-2 rounded-lg">
                                <div className="text-xs text-muted">{x.l}</div>
                                <div className="font-semibold text-darktext">
                                  {x.v}
                                  {x.max && <span className="text-xs text-muted">/{x.max}</span>}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Radar visuel */}
              <div className="card p-5">
                <h3 className="font-semibold text-darktext mb-4">Profil des offres comparées</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <RadarChart
                    data={[
                      { critere: "Prix (ICP)", ...Object.fromEntries(resultat.classement.map((c) => [c.reference_unique, c.icp])) },
                      { critere: "Géo (IPG)", ...Object.fromEntries(resultat.classement.map((c) => [c.reference_unique, c.ipg])) },
                      { critere: "Source (IFS)", ...Object.fromEntries(resultat.classement.map((c) => [c.reference_unique, c.ifs])) },
                      { critere: "Global (IOG)", ...Object.fromEntries(resultat.classement.map((c) => [c.reference_unique, c.iog])) },
                    ]}
                  >
                    <PolarGrid stroke="#E5E7EB" />
                    <PolarAngleAxis dataKey="critere" tick={{ fill: "#1F2933", fontSize: 12 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                    {resultat.classement.map((c, i) => (
                      <Radar
                        key={c.offre_id}
                        name={c.reference_unique}
                        dataKey={c.reference_unique}
                        stroke={["#3F5F45", "#D4A64A", "#2E7D52", "#B8860B"][i]}
                        fill={["#3F5F45", "#D4A64A", "#2E7D52", "#B8860B"][i]}
                        fillOpacity={0.15}
                      />
                    ))}
                  </RadarChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 justify-center mt-2 text-xs">
                  {resultat.classement.map((c, i) => (
                    <span key={c.offre_id} className="flex items-center gap-1">
                      <span
                        className="w-3 h-3 rounded-sm"
                        style={{ background: ["#3F5F45", "#D4A64A", "#2E7D52", "#B8860B"][i] }}
                      />
                      {c.reference_unique}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}
