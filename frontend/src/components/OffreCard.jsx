import { Link } from "react-router-dom";
import { formatPrix, formatNombre, SOURCES, STATUTS } from "../utils/format";
import Badge from "./Badge";

export default function OffreCard({ offre, selected, onSelect }) {
  const statutInfo = STATUTS[offre.statut] || { label: offre.statut, couleur: "bg-gray-100 text-gray-700" };

  return (
    <div className={`card p-4 ${selected ? "ring-2 ring-primary" : ""}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-xs text-muted font-mono">{offre.reference_unique}</div>
          <Link
            to={`/offres/${offre.id}`}
            className="text-base font-semibold text-darktext hover:text-primary line-clamp-1"
          >
            {offre.nom}
          </Link>
        </div>
        {onSelect && (
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelect(offre.id)}
            className="mt-1 w-4 h-4 accent-primary cursor-pointer"
          />
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
        <div>
          <div className="text-xs text-muted">Prix</div>
          <div className="font-semibold text-darktext">{formatPrix(offre.prix)}</div>
        </div>
        <div>
          <div className="text-xs text-muted">Surface</div>
          <div className="font-semibold text-darktext">{formatNombre(offre.surface)} m²</div>
        </div>
        <div>
          <div className="text-xs text-muted">Prix au m²</div>
          <div className="font-semibold text-olive">{formatNombre(offre.prix_m2)} DH</div>
        </div>
        <div>
          <div className="text-xs text-muted">Localisation</div>
          <div className="font-medium text-darktext truncate">
            {offre.quartier || "—"}, {offre.ville || "—"}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <Badge color={offre.source === "client_direct" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"}>
          {SOURCES[offre.source]}
        </Badge>
        <Badge color={statutInfo.couleur}>{statutInfo.label}</Badge>
      </div>
    </div>
  );
}
