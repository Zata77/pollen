/**
 * Helpers de formatage — Couche INTERFACE.
 */

export const formatPrix = (n) => {
  if (n == null) return "—";
  return new Intl.NumberFormat("fr-FR", {
    style: "decimal",
    maximumFractionDigits: 0,
  }).format(n) + " DH";
};

export const formatNombre = (n, decimales = 0) => {
  if (n == null) return "—";
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(n);
};

export const formatDate = (d) => {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const SOURCES = {
  client_direct: "Client direct",
  courtier: "Courtier",
};

export const STATUTS = {
  NOUVELLE: { label: "Nouvelle", couleur: "bg-blue-100 text-blue-800" },
  EN_VALIDATION: { label: "En validation", couleur: "bg-yellow-100 text-yellow-800" },
  ACTIVE: { label: "Active", couleur: "bg-green-100 text-green-800" },
  FILTREE: { label: "Filtrée", couleur: "bg-indigo-100 text-indigo-800" },
  SELECTIONNEE: { label: "Sélectionnée", couleur: "bg-purple-100 text-purple-800" },
  COMPAREE: { label: "Comparée", couleur: "bg-pink-100 text-pink-800" },
  VERDICT_RENDU: { label: "Verdict rendu", couleur: "bg-emerald-100 text-emerald-800" },
  ARCHIVEE: { label: "Archivée", couleur: "bg-gray-200 text-gray-700" },
  SUPPRIMEE: { label: "Supprimée", couleur: "bg-red-100 text-red-800" },
};

export const QUALIFICATIFS = {
  EXCELLENTE: { label: "Excellente", couleur: "bg-success text-white" },
  BONNE: { label: "Bonne", couleur: "bg-emerald-100 text-emerald-800" },
  MOYENNE: { label: "Moyenne", couleur: "bg-alert text-white" },
  A_EVITER: { label: "À éviter", couleur: "bg-danger text-white" },
};
