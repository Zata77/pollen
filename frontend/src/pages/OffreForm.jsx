import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Topbar from "../components/Topbar";
import Spinner from "../components/Spinner";
import Toast from "../components/Toast";
import { offres as offresApi } from "../api/endpoints";
import { formatNombre } from "../utils/format";

const initial = {
  nom: "",
  source: "client_direct",
  nom_contact: "",
  telephone_contact: "",
  prix: "",
  surface: "",
  adresse: "",
  ville: "",
  quartier: "",
  latitude: "",
  longitude: "",
  notes: "",
  date_validite: "",
};

export default function OffreForm() {
  const { id } = useParams();
  const isEdition = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [erreurs, setErreurs] = useState({});

  useEffect(() => {
    if (isEdition) {
      setLoading(true);
      offresApi
        .detail(id)
        .then((o) => {
          setForm({
            ...initial,
            ...o,
            prix: String(o.prix || ""),
            surface: String(o.surface || ""),
            latitude: o.latitude ?? "",
            longitude: o.longitude ?? "",
            date_validite: o.date_validite ? o.date_validite.slice(0, 10) : "",
          });
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdition]);

  // Calcul du prix au m² en direct
  const prixM2 =
    form.prix && form.surface && Number(form.surface) > 0
      ? Number(form.prix) / Number(form.surface)
      : 0;

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const valider = () => {
    const e = {};
    if (!form.nom || form.nom.length < 2) e.nom = "Nom obligatoire";
    if (!form.source) e.source = "Source obligatoire";
    if (!form.prix || Number(form.prix) <= 0) e.prix = "Prix > 0 obligatoire";
    if (!form.surface || Number(form.surface) <= 0) e.surface = "Surface > 0 obligatoire";
    setErreurs(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!valider()) return;

    const payload = {
      ...form,
      prix: Number(form.prix),
      surface: Number(form.surface),
      latitude: form.latitude ? Number(form.latitude) : null,
      longitude: form.longitude ? Number(form.longitude) : null,
      date_validite: form.date_validite || null,
    };
    // Nettoyer les champs vides
    Object.keys(payload).forEach((k) => {
      if (payload[k] === "") payload[k] = null;
    });

    setSaving(true);
    try {
      const res = isEdition
        ? await offresApi.modifier(id, payload)
        : await offresApi.creer(payload);
      setToast({ type: "success", message: `Offre ${res.reference_unique} ${isEdition ? "modifiée" : "créée"} ✓` });
      setTimeout(() => navigate(`/offres/${res.id}`), 800);
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.detail || "Erreur lors de l'enregistrement.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <><Topbar title="Chargement…" /><Spinner /></>;

  return (
    <>
      <Topbar
        title={isEdition ? "Modifier l'offre" : "Nouvelle offre"}
        subtitle={
          isEdition
            ? `Référence ${form.reference_unique || ""}`
            : "L'identifiant unique sera généré automatiquement"
        }
      />

      <form onSubmit={onSubmit} className="p-6 space-y-6 max-w-4xl">
        {/* Bloc 1 : Informations principales */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-darktext">Informations principales</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Nom de l'offre <span className="text-danger">*</span></label>
              <input
                name="nom"
                value={form.nom}
                onChange={onChange}
                className="input"
                placeholder="Ex: Terrain Targa 1200m²"
              />
              {erreurs.nom && <p className="text-xs text-danger mt-1">{erreurs.nom}</p>}
            </div>

            <div>
              <label className="label">Source <span className="text-danger">*</span></label>
              <select name="source" value={form.source} onChange={onChange} className="input">
                <option value="client_direct">Client direct</option>
                <option value="courtier">Courtier</option>
              </select>
            </div>

            <div>
              <label className="label">Nom du contact</label>
              <input name="nom_contact" value={form.nom_contact || ""} onChange={onChange} className="input" />
            </div>

            <div>
              <label className="label">Téléphone</label>
              <input name="telephone_contact" value={form.telephone_contact || ""} onChange={onChange} className="input" />
            </div>
          </div>
        </div>

        {/* Bloc 2 : Prix & surface */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-darktext">Prix et surface</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Prix (DH) <span className="text-danger">*</span></label>
              <input
                type="number"
                name="prix"
                value={form.prix}
                onChange={onChange}
                className="input"
                placeholder="Ex: 3500000"
              />
              {erreurs.prix && <p className="text-xs text-danger mt-1">{erreurs.prix}</p>}
            </div>

            <div>
              <label className="label">Surface (m²) <span className="text-danger">*</span></label>
              <input
                type="number"
                name="surface"
                value={form.surface}
                onChange={onChange}
                className="input"
                placeholder="Ex: 1200"
              />
              {erreurs.surface && <p className="text-xs text-danger mt-1">{erreurs.surface}</p>}
            </div>

            <div>
              <label className="label">Prix au m² (auto)</label>
              <div className="input bg-bg font-semibold text-olive">
                {prixM2 > 0 ? `${formatNombre(prixM2, 2)} DH` : "—"}
              </div>
            </div>
          </div>
        </div>

        {/* Bloc 3 : Localisation */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-darktext">Localisation</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Adresse</label>
              <input name="adresse" value={form.adresse || ""} onChange={onChange} className="input" />
            </div>
            <div>
              <label className="label">Ville</label>
              <input name="ville" value={form.ville || ""} onChange={onChange} className="input" placeholder="Ex: Marrakech" />
            </div>
            <div>
              <label className="label">Quartier</label>
              <input name="quartier" value={form.quartier || ""} onChange={onChange} className="input" placeholder="Ex: Targa" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">Latitude</label>
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={form.latitude || ""}
                  onChange={onChange}
                  className="input"
                  placeholder="31.6504"
                />
              </div>
              <div>
                <label className="label">Longitude</label>
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={form.longitude || ""}
                  onChange={onChange}
                  className="input"
                  placeholder="-7.9870"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bloc 4 : Notes & validité */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-darktext">Compléments</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Date de validité de l'offre</label>
              <input
                type="date"
                name="date_validite"
                value={form.date_validite || ""}
                onChange={onChange}
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Notes / renseignements</label>
            <textarea
              name="notes"
              value={form.notes || ""}
              onChange={onChange}
              rows="4"
              className="input"
              placeholder="Particularités, accès, viabilité, négociabilité…"
            />
          </div>
        </div>

        {/* Boutons */}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Enregistrement…" : isEdition ? "💾 Enregistrer" : "➕ Créer l'offre"}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-ghost">
            Annuler
          </button>
        </div>
      </form>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}
