"""
Service de comparaison intelligente — Couche TRAITEMENT / LOGIQUE MÉTIER.

Calcul des indices :
- IPM : Indice prix au m²            (prix / surface)
- ICP : Indice de compétitivité prix (vs prix moyen de la zone)
- IPG : Indice de pertinence géographique
- IFS : Indice de fiabilité source
- IOG : Indice d'opportunité globale (score pondéré final)

Pondération par défaut (somme = 1) :
    ICP : 40 %
    IPG : 30 %
    IFS : 20 %
    Surface/Prix : 10 %
"""

from datetime import datetime
from typing import Dict, List, Tuple, Optional
from sqlalchemy.orm import Session

from models import (
    Offre, Comparaison, ResultatComparaison, SourceOffre,
    Qualificatif, CritereComparaison, StatutOffre,
)
from schemas.comparison_schema import ComparaisonRequest


# ==============================================================
#                        INDICES
# ==============================================================

def calculer_ipm(offre: Offre) -> float:
    """Indice prix au m². Identique à offre.prix_m2."""
    if offre.surface <= 0:
        return 0.0
    return round(offre.prix / offre.surface, 2)


def prix_moyen_zone(db: Session, offre: Offre) -> float:
    """
    Prix moyen au m² dans la zone : on regarde d'abord par quartier,
    puis par ville, puis sur l'ensemble si on n'a pas de données.
    """
    base = db.query(Offre).filter(Offre.prix_m2 > 0)

    if offre.quartier:
        offres = base.filter(Offre.quartier == offre.quartier).all()
        if len(offres) >= 2:
            return sum(o.prix_m2 for o in offres) / len(offres)

    if offre.ville:
        offres = base.filter(Offre.ville == offre.ville).all()
        if len(offres) >= 2:
            return sum(o.prix_m2 for o in offres) / len(offres)

    offres = base.all()
    if not offres:
        return offre.prix_m2 or 1.0
    return sum(o.prix_m2 for o in offres) / len(offres)


def calculer_icp(offre: Offre, prix_moyen: float) -> float:
    """
    Indice de compétitivité prix (0 .. 100).
    Plus le prix au m² est inférieur au prix moyen, plus le score est élevé.
    Un écart de -25 % donne 100, +25 % donne 0, et 0 % donne 50.
    """
    if prix_moyen <= 0:
        return 50.0
    ecart = (prix_moyen - offre.prix_m2) / prix_moyen  # > 0 = plus bas que la moyenne
    score = 50 + (ecart * 200)  # ±25 % => ±50 points
    return round(max(0.0, min(100.0, score)), 2)


def calculer_ipg(
    offre: Offre,
    offres_peripheriques: List[Offre],
    offre_reference: Optional[Offre] = None,
) -> float:
    """
    Indice de pertinence géographique (0 .. 100).
    - même quartier qu'une offre comparée    : 90
    - même ville qu'une offre comparée        : 60
    - localisation différente                 : 35
    - bonus densité : + 1 par offre proche dans la zone (max +10)
    """
    base = 35.0
    if offre_reference:
        if (
            offre.quartier
            and offre_reference.quartier
            and offre.quartier.strip().lower() == offre_reference.quartier.strip().lower()
        ):
            base = 90.0
        elif (
            offre.ville
            and offre_reference.ville
            and offre.ville.strip().lower() == offre_reference.ville.strip().lower()
        ):
            base = 60.0

    # Bonus densité
    densite = sum(
        1
        for o in offres_peripheriques
        if o.id != offre.id
        and o.quartier
        and offre.quartier
        and o.quartier.strip().lower() == offre.quartier.strip().lower()
    )
    bonus = min(10, densite)
    return round(min(100.0, base + bonus), 2)


def calculer_ifs(offre: Offre) -> float:
    """
    Indice de fiabilité source (0 .. 100).
    - Client direct : 90
    - Courtier      : 65
    - Pénalité ancienneté : -5 par mois au-delà de 2 mois (max -30)
    """
    if offre.source == SourceOffre.CLIENT_DIRECT:
        score = 90.0
    elif offre.source == SourceOffre.COURTIER:
        score = 65.0
    else:
        score = 50.0

    # Pénalité ancienneté
    if offre.date_enregistrement:
        delta = datetime.utcnow() - offre.date_enregistrement
        mois = delta.days // 30
        if mois > 2:
            score -= min(30, (mois - 2) * 5)

    return round(max(0.0, min(100.0, score)), 2)


def calculer_score_surface_prix(offre: Offre, offres_comparees: List[Offre]) -> float:
    """
    Score (0..100) du rapport surface/prix relatif au lot comparé.
    L'offre offrant le plus de m² par dirham obtient 100, la moins bonne 0.
    """
    if not offres_comparees:
        return 50.0
    rapports = []
    for o in offres_comparees:
        r = o.surface / o.prix if o.prix > 0 else 0
        rapports.append(r)
    rapport_offre = offre.surface / offre.prix if offre.prix > 0 else 0
    rmin, rmax = min(rapports), max(rapports)
    if rmax == rmin:
        return 50.0
    return round(((rapport_offre - rmin) / (rmax - rmin)) * 100, 2)


def calculer_iog(
    icp: float, ipg: float, ifs: float, sp: float, ponderation: Dict[str, float]
) -> float:
    """Score d'opportunité globale (0..100)."""
    score = (
        icp * ponderation.get("ICP", 0.4)
        + ipg * ponderation.get("IPG", 0.3)
        + ifs * ponderation.get("IFS", 0.2)
        + sp * ponderation.get("SP", 0.1)
    )
    return round(max(0.0, min(100.0, score)), 2)


def determiner_qualificatif(score: float) -> str:
    if score >= 80:
        return Qualificatif.EXCELLENTE
    if score >= 65:
        return Qualificatif.BONNE
    if score >= 45:
        return Qualificatif.MOYENNE
    return Qualificatif.A_EVITER


# ==============================================================
#                     PONDÉRATION
# ==============================================================

def ponderation_pour_critere(critere: str, custom: Optional[Dict[str, float]] = None) -> Dict[str, float]:
    if critere == CritereComparaison.MEILLEUR_PRIX:
        return {"ICP": 0.7, "IPG": 0.1, "IFS": 0.1, "SP": 0.1}
    if critere == CritereComparaison.MEILLEUR_RAPPORT_SURFACE_PRIX:
        return {"ICP": 0.3, "IPG": 0.1, "IFS": 0.1, "SP": 0.5}
    if critere == CritereComparaison.MEILLEURE_LOCALISATION:
        return {"ICP": 0.2, "IPG": 0.6, "IFS": 0.1, "SP": 0.1}
    if critere == CritereComparaison.PONDERATION_PERSONNALISEE and custom:
        # Normaliser pour que la somme = 1.0
        total = sum(custom.values()) or 1.0
        return {k: v / total for k, v in custom.items()}
    # défaut
    return {"ICP": 0.4, "IPG": 0.3, "IFS": 0.2, "SP": 0.1}


# ==============================================================
#                  EXÉCUTION DE LA COMPARAISON
# ==============================================================

def comparer_offres(
    db: Session, utilisateur_id: int, requete: ComparaisonRequest
) -> Tuple[Comparaison, List[dict]]:
    offres = (
        db.query(Offre).filter(Offre.id.in_(requete.offre_ids)).all()
    )
    if len(offres) < 2:
        raise ValueError("Au moins 2 offres valides sont nécessaires pour comparer.")

    ponderation = ponderation_pour_critere(
        requete.critere_prioritaire, requete.ponderation_personnalisee
    )

    # Création de l'enregistrement Comparaison
    comparaison = Comparaison(
        utilisateur_id=utilisateur_id,
        critere_prioritaire=requete.critere_prioritaire,
    )
    db.add(comparaison)
    db.flush()  # pour obtenir l'id

    resultats_dicts = []
    for offre in offres:
        ipm = calculer_ipm(offre)
        prix_moyen = prix_moyen_zone(db, offre)
        icp = calculer_icp(offre, prix_moyen)
        ipg = calculer_ipg(offre, offres, offres[0] if offres else None)
        ifs = calculer_ifs(offre)
        sp = calculer_score_surface_prix(offre, offres)
        iog = calculer_iog(icp, ipg, ifs, sp, ponderation)
        qualificatif = determiner_qualificatif(iog)

        resultat = ResultatComparaison(
            comparaison_id=comparaison.id,
            offre_id=offre.id,
            ipm=ipm, icp=icp, ipg=ipg, ifs=ifs, iog=iog,
            score_global=iog, qualificatif=qualificatif,
        )
        db.add(resultat)

        # Marquer l'offre comme comparée
        offre.statut = StatutOffre.COMPAREE

        resultats_dicts.append({
            "offre_id": offre.id,
            "reference_unique": offre.reference_unique,
            "nom": offre.nom,
            "prix": offre.prix,
            "surface": offre.surface,
            "prix_m2": offre.prix_m2,
            "ipm": ipm, "icp": icp, "ipg": ipg, "ifs": ifs, "iog": iog,
            "score_global": iog,
            "qualificatif": qualificatif,
        })

    # Classement
    resultats_dicts.sort(key=lambda r: r["score_global"], reverse=True)
    meilleure = resultats_dicts[0]

    # Justification en langage naturel
    comparaison.offre_recommandee_id = meilleure["offre_id"]
    comparaison.justification = construire_justification(meilleure)

    # Marquer la meilleure comme verdict rendu
    db.query(Offre).filter(Offre.id == meilleure["offre_id"]).update(
        {Offre.statut: StatutOffre.VERDICT_RENDU}
    )

    db.commit()
    db.refresh(comparaison)
    return comparaison, resultats_dicts


def construire_justification(meilleure: dict) -> str:
    """Construit une justification courte et claire en français."""
    parties = [f"L'offre {meilleure['reference_unique']} ({meilleure['nom']})"]

    if meilleure["icp"] >= 70:
        parties.append("affiche un prix au m² nettement inférieur à la moyenne de la zone")
    elif meilleure["icp"] >= 50:
        parties.append("affiche un prix au m² aligné sur la moyenne de la zone")

    if meilleure["ifs"] >= 80:
        parties.append("provient d'une source très fiable")
    elif meilleure["ifs"] >= 60:
        parties.append("provient d'une source fiable")

    if meilleure["ipg"] >= 75:
        parties.append("est très bien située")

    parties.append(
        f"avec un score global de {meilleure['score_global']:.1f}/100 ({meilleure['qualificatif'].lower()})"
    )
    return ", ".join(parties) + "."
