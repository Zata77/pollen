"""
Service de filtrage — Couche TRAITEMENT / LOGIQUE MÉTIER.

Responsabilités :
- Combinaison de filtres (budget, surface, ville, quartier, source, statut, date)
- Mémorisation de l'historique des derniers filtres utilisés
"""

from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_

from models import Offre, FiltreHistorique
from schemas.comparison_schema import FiltreRequest


def filtrer_offres(db: Session, f: FiltreRequest) -> List[Offre]:
    requete = db.query(Offre)
    conditions = []

    if f.budget_max is not None:
        conditions.append(Offre.prix <= f.budget_max)
    if f.surface_min is not None:
        conditions.append(Offre.surface >= f.surface_min)
    if f.surface_max is not None:
        conditions.append(Offre.surface <= f.surface_max)
    if f.ville:
        conditions.append(Offre.ville.ilike(f"%{f.ville}%"))
    if f.quartier:
        conditions.append(Offre.quartier.ilike(f"%{f.quartier}%"))
    if f.source:
        conditions.append(Offre.source == f.source)
    if f.statut:
        conditions.append(Offre.statut == f.statut)
    if f.date_min:
        conditions.append(Offre.date_enregistrement >= f.date_min)

    if conditions:
        requete = requete.filter(and_(*conditions))

    return requete.order_by(Offre.date_enregistrement.desc()).all()


def memoriser_filtre(db: Session, utilisateur_id: int, f: FiltreRequest) -> FiltreHistorique:
    entree = FiltreHistorique(
        utilisateur_id=utilisateur_id,
        budget_max=f.budget_max,
        surface_min=f.surface_min,
        surface_max=f.surface_max,
        localisation=f.ville or f.quartier,
        source=f.source,
    )
    db.add(entree)
    db.commit()
    db.refresh(entree)
    return entree


def derniers_filtres(db: Session, utilisateur_id: int, n: int = 5) -> List[FiltreHistorique]:
    return (
        db.query(FiltreHistorique)
        .filter(FiltreHistorique.utilisateur_id == utilisateur_id)
        .order_by(FiltreHistorique.date_utilisation.desc())
        .limit(n)
        .all()
    )
