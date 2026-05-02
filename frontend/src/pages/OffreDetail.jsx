import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import Topbar from "../components/Topbar";
import Spinner from "../components/Spinner";
import Badge from "../components/Badge";
import { offres as offresApi } from "../api/endpoints";
import { formatPrix, formatNombre, formatDate, SOURCES, STATUTS } from "../utils/format";

// Fix icônes Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function OffreDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [offre, setOffre] = useState(null);

  useEffect(() => {
    offresApi.detail(id).then(setOffre);
  }, [id]);

  if (!offre) return <><Topbar title="Chargement…" /><Spinner /></>;

  const statut = STATUTS[offre.statut] || { label: offre.statut, couleur: "bg-gray-100 text-gray-700" };

  return (
    <>
      <Topbar
        title={offre.nom}
        subtitle={`Référence ${offre.reference_unique}`}
        action={
          <div className="flex gap-2">
            <button onClick={() => navigate("/offres")} className="btn-ghost">← Retour</button>
            <Link to={`/offres/${offre.id}/modifier`} className="btn-primary">
              ✏️ Modifier
            </Link>
          </div>
        }
      />

      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne 1 & 2 : Infos */}
        <div className="lg:col-span-2 space-y-6">
          {/* En-tête : prix / surface / m² */}
          <div className="card p-6 grid grid-cols-3 gap-6">
            <div>
              <div className="text-xs text-muted">Prix demandé</div>
              <div className="text-2xl font-bold text-darktext mt-1">{formatPrix(offre.prix)}</div>
            </div>
            <div>
              <div className="text-xs text-muted">Surface</div>
              <div className="text-2xl font-bold text-darktext mt-1">{formatNombre(offre.surface)} m²</div>
            </div>
            <div>
              <div className="text-xs text-muted">Prix au m²</div>
              <div className="text-2xl font-bold text-olive mt-1">{formatNombre(offre.prix_m2)} DH</div>
            </div>
          </div>

          {/* Statut & source */}
          <div className="card p-5 space-y-4">
            <h3 className="font-semibold text-darktext">Statut & source</h3>
            <div className="flex flex-wrap gap-3">
              <Badge color={offre.source === "client_direct" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"}>
                {SOURCES[offre.source]}
              </Badge>
              <Badge color={statut.couleur}>{statut.label}</Badge>
              <Badge color="bg-gray-100 text-gray-700">
                Enregistrée le {formatDate(offre.date_enregistrement)}
              </Badge>
              {offre.date_validite && (
                <Badge color="bg-amber-100 text-amber-800">
                  Valide jusqu'au {formatDate(offre.date_validite)}
                </Badge>
              )}
            </div>
          </div>

          {/* Contact */}
          <div className="card p-5">
            <h3 className="font-semibold text-darktext mb-3">Contact</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-muted">Nom</div>
                <div className="text-darktext font-medium">{offre.nom_contact || "—"}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Téléphone</div>
                <div className="text-darktext font-medium">
                  {offre.telephone_contact ? (
                    <a href={`tel:${offre.telephone_contact}`} className="hover:text-primary">
                      {offre.telephone_contact}
                    </a>
                  ) : (
                    "—"
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Localisation */}
          <div className="card p-5">
            <h3 className="font-semibold text-darktext mb-3">Localisation</h3>
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <div className="text-xs text-muted">Adresse</div>
                <div className="text-darktext">{offre.adresse || "—"}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Ville / Quartier</div>
                <div className="text-darktext font-medium">
                  {offre.quartier ? `${offre.quartier}, ` : ""}
                  {offre.ville || "—"}
                </div>
              </div>
            </div>

            {offre.latitude && offre.longitude && (
              <div className="h-72">
                <MapContainer
                  center={[offre.latitude, offre.longitude]}
                  zoom={14}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  />
                  <Marker position={[offre.latitude, offre.longitude]} />
                </MapContainer>
              </div>
            )}
          </div>

          {/* Notes */}
          {offre.notes && (
            <div className="card p-5">
              <h3 className="font-semibold text-darktext mb-3">Notes</h3>
              <p className="text-sm text-darktext whitespace-pre-line">{offre.notes}</p>
            </div>
          )}
        </div>

        {/* Colonne 3 : Actions */}
        <div className="space-y-4">
          <div className="card p-5 space-y-2">
            <h3 className="font-semibold text-darktext mb-2">Actions</h3>
            <Link to={`/offres/${offre.id}/modifier`} className="btn-primary w-full">
              ✏️ Modifier l'offre
            </Link>
            <Link
              to="/comparaison"
              state={{ offre_ids: [offre.id] }}
              className="btn-olive w-full"
            >
              ⚖️ Ajouter à une comparaison
            </Link>
            <Link to="/carte" state={{ focus: offre.id }} className="btn-ghost w-full">
              🗺️ Voir sur la carte
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
