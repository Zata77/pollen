import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line,
} from "recharts";
import Topbar from "../components/Topbar";
import KPICard from "../components/KPICard";
import Spinner from "../components/Spinner";
import { dashboard } from "../api/endpoints";
import { formatPrix, formatNombre, SOURCES } from "../utils/format";

const COULEURS_SOURCES = ["#3F5F45", "#D4A64A"];

export default function Dashboard() {
  const navigate = useNavigate();
  const [kpi, setKpi] = useState(null);
  const [graphs, setGraphs] = useState(null);
  const [alertes, setAlertes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboard.kpi(), dashboard.graphiques(), dashboard.alertes()])
      .then(([k, g, a]) => {
        setKpi(k);
        setGraphs(g);
        setAlertes(a);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <><Topbar title="Tableau de bord" /><Spinner /></>;

  const dataSources = [
    { name: "Client direct", value: kpi.offres_client_direct },
    { name: "Courtier", value: kpi.offres_courtier },
  ];

  return (
    <>
      <Topbar
        title="Tableau de bord"
        subtitle="Vue d'ensemble des offres reçues — cliquez sur un KPI pour filtrer"
      />

      <div className="p-6 space-y-6">
        {/* === KPI === */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            label="Total des offres"
            value={kpi.total_offres}
            icon="📋"
            color="primary"
            onClick={() => navigate("/offres")}
          />
          <KPICard
            label="Client direct"
            value={kpi.offres_client_direct}
            icon="👤"
            color="success"
            onClick={() => navigate("/filtrage", { state: { source: "client_direct" } })}
          />
          <KPICard
            label="Courtier"
            value={kpi.offres_courtier}
            icon="🤝"
            color="olive"
            onClick={() => navigate("/filtrage", { state: { source: "courtier" } })}
          />
          <KPICard
            label="Opportunités"
            value={kpi.nb_opportunites}
            icon="✨"
            color="alert"
          />
          <KPICard
            label="Prix moyen au m²"
            value={formatNombre(kpi.prix_moyen_m2)}
            suffix="DH"
            icon="📐"
            color="olive"
          />
          <KPICard
            label="Volume financier"
            value={formatPrix(kpi.volume_financier_total)}
            icon="💰"
            color="primary"
          />
          <KPICard
            label="Récentes (7j)"
            value={kpi.offres_recentes_7j}
            icon="🕐"
            color="success"
          />
          <KPICard
            label="Alertes actives"
            value={alertes.length}
            icon="🔔"
            color="danger"
          />
        </div>

        {/* === Graphiques === */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Répartition par source */}
          <div className="card p-5">
            <h3 className="font-semibold text-darktext mb-4">Répartition par source</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={dataSources}
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ value }) => value}
                >
                  {dataSources.map((_, i) => (
                    <Cell key={i} fill={COULEURS_SOURCES[i]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Évolution mensuelle */}
          <div className="card p-5">
            <h3 className="font-semibold text-darktext mb-4">Évolution mensuelle des offres</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={graphs.evolution_mois}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="mois" stroke="#6B7280" />
                <YAxis stroke="#6B7280" allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="nombre"
                  stroke="#D4A64A"
                  strokeWidth={3}
                  dot={{ fill: "#D4A64A", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Distribution prix au m² */}
          <div className="card p-5">
            <h3 className="font-semibold text-darktext mb-4">Distribution des prix au m²</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={graphs.distribution_prix_m2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="tranche" stroke="#6B7280" />
                <YAxis stroke="#6B7280" allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="nombre" fill="#3F5F45" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Prix moyen par zone */}
          <div className="card p-5">
            <h3 className="font-semibold text-darktext mb-4">Prix moyen au m² par ville</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={graphs.prix_par_zone}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="zone" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip formatter={(v) => `${formatNombre(v)} DH`} />
                <Bar dataKey="prix_m2_moyen" fill="#D4A64A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* === Alertes === */}
        <div className="card p-5">
          <h3 className="font-semibold text-darktext mb-4 flex items-center gap-2">
            <span>🔔</span> Alertes et opportunités
          </h3>
          {alertes.length === 0 ? (
            <p className="text-sm text-muted">Aucune alerte active actuellement.</p>
          ) : (
            <div className="space-y-2">
              {alertes.map((a, i) => (
                <button
                  key={i}
                  onClick={() => navigate(`/offres/${a.offre_id}`)}
                  className="w-full text-left flex items-start gap-3 p-3 rounded-lg hover:bg-bg transition-colors"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-2 ${
                      a.priorite === "haute"
                        ? "bg-danger"
                        : a.priorite === "moyenne"
                        ? "bg-alert"
                        : "bg-olive"
                    }`}
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-darktext">{a.message}</div>
                    <div className="text-xs text-muted mt-0.5">
                      {a.type.replaceAll("_", " ")} · {a.priorite}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
