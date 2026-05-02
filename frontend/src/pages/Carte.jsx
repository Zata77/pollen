import { useEffect, useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import Topbar from "../components/Topbar";
import Spinner from "../components/Spinner";
import { offres as offresApi } from "../api/endpoints";
import { formatPrix, formatNombre, SOURCES } from "../utils/format";

// Fix icônes Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Icône colorée par source
const iconeOlive = new L.DivIcon({
  className: "",
  html: `<div style="background:#3F5F45;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,.3)"></div>`,
  iconSize: [20, 20],
});
const iconePrimary = new L.DivIcon({
  className: "",
  html: `<div style="background:#D4A64A;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,.3)"></div>`,
  iconSize: [20, 20],
});

// Composant pour centrer auto sur les offres
function CentrerSurOffres({ offres }) {
  const map = useMap();
  useEffect(() => {
    if (offres.length === 0) return;
    const bounds = L.latLngBounds(offres.map((o) => [o.latitude, o.longitude]));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
  }, [offres, map]);
  return null;
}

export default function Carte() {
  const location = useLocation();
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtreSource, setFiltreSource] = useState("");
  const [filtreVille, setFiltreVille] = useState("");

  useEffect(() => {
    offresApi.lister().then(setOffres).finally(() => setLoading(false));
  }, []);

  const offresVisibles = useMemo(() => {
    return offres.filter((o) => {
      if (!o.latitude || !o.longitude) return false;
      if (filtreSource && o.source !== filtreSource) return false;
      if (filtreVille && (o.ville || "").toLowerCase() !== filtreVille.toLowerCase()) return false;
      return true;
    });
  }, [offres, filtreSource, filtreVille]);

  const villes = useMemo(
    () => [...new Set(offres.map((o) => o.ville).filter(Boolean))].sort(),
    [offres]
  );

  if (loading) return <><Topbar title="Carte" /><Spinner /></>;

  // Centre par défaut : Maroc
  const centreInitial = [31.7917, -7.0926];

  return (
    <>
      <Topbar
        title="Carte des offres"
        subtitle={`${offresVisibles.length} offre(s) géolocalisée(s)`}
      />

      <div className="p-6 space-y-4">
        {/* Filtres rapides */}
        <div className="card p-4 flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted font-medium">Filtres :</span>
          <select
            value={filtreSource}
            onChange={(e) => setFiltreSource(e.target.value)}
            className="input w-auto"
          >
            <option value="">Toutes les sources</option>
            <option value="client_direct">Client direct</option>
            <option value="courtier">Courtier</option>
          </select>
          <select
            value={filtreVille}
            onChange={(e) => setFiltreVille(e.target.value)}
            className="input w-auto"
          >
            <option value="">Toutes les villes</option>
            {villes.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
          <div className="flex items-center gap-2 ml-auto text-xs text-muted">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-olive border-2 border-white shadow"></span>
              Client direct
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-primary border-2 border-white shadow"></span>
              Courtier
            </span>
          </div>
        </div>

        {/* Carte */}
        <div className="card overflow-hidden" style={{ height: "70vh" }}>
          <MapContainer center={centreInitial} zoom={6} scrollWheelZoom>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            <CentrerSurOffres offres={offresVisibles} />
            {offresVisibles.map((o) => (
              <Marker
                key={o.id}
                position={[o.latitude, o.longitude]}
                icon={o.source === "client_direct" ? iconeOlive : iconePrimary}
              >
                <Popup>
                  <div className="space-y-1 text-sm">
                    <div className="font-mono text-xs text-gray-500">{o.reference_unique}</div>
                    <div className="font-semibold">{o.nom}</div>
                    <div>📍 {o.quartier}, {o.ville}</div>
                    <div>💰 {formatPrix(o.prix)}</div>
                    <div>📐 {formatNombre(o.surface)} m² — {formatNombre(o.prix_m2)} DH/m²</div>
                    <div className="text-xs text-gray-600 italic">{SOURCES[o.source]}</div>
                    <Link
                      to={`/offres/${o.id}`}
                      className="block mt-2 text-olive font-medium hover:underline"
                    >
                      Voir le détail →
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </>
  );
}
