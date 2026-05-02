"""
Service Tableau de bord — Couche TRAITEMENT / LOGIQUE MÉTIER.

Responsabilités :
- KPI principaux (volumes, moyennes, comptages)
- Données pour graphiques dynamiques
- Détection d'alertes (opportunités, expirations prochaines, etc.)
"""

from datetime import datetime, timedelta
from collections import defaultdict
from typing import Dict, Any, List
from sqlalchemy.orm import Session

from models import Offre, SourceOffre, StatutOffre


SEUIL_OPPORTUNITE_ECART = 0.10  # 10 % sous la moyenne de zone


# ===================== KPI =====================

def kpi_dashboard(db: Session) -> Dict[str, Any]:
    offres = db.query(Offre).filter(Offre.statut != StatutOffre.SUPPRIMEE).all()

    total = len(offres)
    nb_client = sum(1 for o in offres if o.source == SourceOffre.CLIENT_DIRECT)
    nb_courtier = sum(1 for o in offres if o.source == SourceOffre.COURTIER)

    prix_m2_valides = [o.prix_m2 for o in offres if o.prix_m2]
    prix_moyen_m2 = sum(prix_m2_valides) / len(prix_m2_valides) if prix_m2_valides else 0

    volume_financier = sum(o.prix for o in offres if o.prix)

    sept_jours = datetime.utcnow() - timedelta(days=7)
    nb_recentes = sum(1 for o in offres if o.date_enregistrement and o.date_enregistrement >= sept_jours)

    nb_opportunites = len(detecter_opportunites(offres))

    return {
        "total_offres": total,
        "offres_client_direct": nb_client,
        "offres_courtier": nb_courtier,
        "prix_moyen_m2": round(prix_moyen_m2, 2),
        "volume_financier_total": round(volume_financier, 2),
        "offres_recentes_7j": nb_recentes,
        "nb_opportunites": nb_opportunites,
    }


# ===================== Graphiques =====================

def graphiques(db: Session) -> Dict[str, Any]:
    offres = db.query(Offre).filter(Offre.statut != StatutOffre.SUPPRIMEE).all()

    # Répartition par source
    repartition_source = {
        "client_direct": sum(1 for o in offres if o.source == SourceOffre.CLIENT_DIRECT),
        "courtier": sum(1 for o in offres if o.source == SourceOffre.COURTIER),
    }

    # Évolution par mois (12 derniers mois)
    par_mois = defaultdict(int)
    for o in offres:
        if o.date_enregistrement:
            cle = o.date_enregistrement.strftime("%Y-%m")
            par_mois[cle] += 1
    evolution_mois = [{"mois": k, "nombre": v} for k, v in sorted(par_mois.items())]

    # Distribution des prix au m² (tranches de 1000)
    tranches = defaultdict(int)
    for o in offres:
        if o.prix_m2:
            t = int(o.prix_m2 // 1000) * 1000
            tranches[t] += 1
    distribution_prix_m2 = [
        {"tranche": f"{k}-{k+1000}", "nombre": v} for k, v in sorted(tranches.items())
    ]

    # Prix moyen par zone (ville)
    par_ville = defaultdict(list)
    for o in offres:
        if o.ville and o.prix_m2:
            par_ville[o.ville].append(o.prix_m2)
    prix_par_zone = [
        {"zone": v, "prix_m2_moyen": round(sum(p) / len(p), 2), "nombre": len(p)}
        for v, p in par_ville.items()
    ]

    return {
        "repartition_source": repartition_source,
        "evolution_mois": evolution_mois,
        "distribution_prix_m2": distribution_prix_m2,
        "prix_par_zone": prix_par_zone,
    }


# ===================== Alertes =====================

def detecter_opportunites(offres: List[Offre]) -> List[Dict[str, Any]]:
    """Détecte les offres dont le prix au m² est inférieur à la moyenne de leur ville."""
    par_ville = defaultdict(list)
    for o in offres:
        if o.ville and o.prix_m2:
            par_ville[o.ville].append(o.prix_m2)

    alertes = []
    for o in offres:
        if not (o.ville and o.prix_m2):
            continue
        liste = par_ville[o.ville]
        if len(liste) < 2:
            continue
        moyenne = sum(liste) / len(liste)
        if o.prix_m2 < moyenne * (1 - SEUIL_OPPORTUNITE_ECART):
            alertes.append({
                "type": "OPPORTUNITE_ICP",
                "offre_id": o.id,
                "reference": o.reference_unique,
                "nom": o.nom,
                "message": (
                    f"{o.reference_unique} : prix m² = {o.prix_m2:.0f} (moyenne ville {o.ville} : {moyenne:.0f})."
                ),
                "priorite": "haute",
            })
    return alertes


def detecter_expirations_prochaines(offres: List[Offre]) -> List[Dict[str, Any]]:
    horizon = datetime.utcnow() + timedelta(days=7)
    alertes = []
    for o in offres:
        if o.date_validite and datetime.utcnow() <= o.date_validite <= horizon:
            alertes.append({
                "type": "EXPIRATION_PROCHAINE",
                "offre_id": o.id,
                "reference": o.reference_unique,
                "nom": o.nom,
                "message": f"Offre {o.reference_unique} expire le {o.date_validite.date()}.",
                "priorite": "moyenne",
            })
    return alertes


def detecter_nouvelles_offres(offres: List[Offre]) -> List[Dict[str, Any]]:
    horizon = datetime.utcnow() - timedelta(days=2)
    alertes = []
    for o in offres:
        if o.date_enregistrement and o.date_enregistrement >= horizon:
            alertes.append({
                "type": "NOUVELLE_OFFRE",
                "offre_id": o.id,
                "reference": o.reference_unique,
                "nom": o.nom,
                "message": f"Nouvelle offre : {o.reference_unique} — {o.nom}.",
                "priorite": "basse",
            })
    return alertes


def alertes_dashboard(db: Session) -> List[Dict[str, Any]]:
    offres = db.query(Offre).filter(Offre.statut != StatutOffre.SUPPRIMEE).all()
    alertes = []
    alertes.extend(detecter_opportunites(offres))
    alertes.extend(detecter_expirations_prochaines(offres))
    alertes.extend(detecter_nouvelles_offres(offres))
    # Trier par priorité
    ordre = {"haute": 0, "moyenne": 1, "basse": 2}
    alertes.sort(key=lambda a: ordre.get(a["priorite"], 99))
    return alertes
