"""
Routes des offres et du filtrage — Couche INTERFACE API.
"""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from schemas.offer_schema import OffreCreate, OffreUpdate, OffreOut
from schemas.comparison_schema import FiltreRequest
from services import offer_service, filter_service
from services.auth_service import get_utilisateur_courant
from models import Utilisateur

router = APIRouter(prefix="/api/offres", tags=["Offres"])


@router.get("", response_model=List[OffreOut])
def lister(_=Depends(get_utilisateur_courant), db: Session = Depends(get_db)):
    return offer_service.lister_offres(db)


@router.get("/{offre_id}", response_model=OffreOut)
def detail(
    offre_id: int,
    _=Depends(get_utilisateur_courant),
    db: Session = Depends(get_db),
):
    offre = offer_service.get_offre(db, offre_id)
    if not offre:
        raise HTTPException(404, "Offre introuvable.")
    return offre


@router.post("", response_model=OffreOut, status_code=201)
def creer(
    data: OffreCreate,
    _=Depends(get_utilisateur_courant),
    db: Session = Depends(get_db),
):
    return offer_service.creer_offre(db, data)


@router.put("/{offre_id}", response_model=OffreOut)
def modifier(
    offre_id: int,
    data: OffreUpdate,
    _=Depends(get_utilisateur_courant),
    db: Session = Depends(get_db),
):
    offre = offer_service.modifier_offre(db, offre_id, data)
    if not offre:
        raise HTTPException(404, "Offre introuvable.")
    return offre


@router.delete("/{offre_id}", status_code=204)
def supprimer(
    offre_id: int,
    _=Depends(get_utilisateur_courant),
    db: Session = Depends(get_db),
):
    if not offer_service.supprimer_offre(db, offre_id):
        raise HTTPException(404, "Offre introuvable.")


@router.post("/filtrer", response_model=List[OffreOut])
def filtrer(
    f: FiltreRequest,
    utilisateur: Utilisateur = Depends(get_utilisateur_courant),
    db: Session = Depends(get_db),
):
    resultats = filter_service.filtrer_offres(db, f)
    # Mémoriser le filtre uniquement s'il contient des critères
    if any(v is not None for v in f.model_dump().values()):
        filter_service.memoriser_filtre(db, utilisateur.id, f)
    return resultats


@router.get("/filtres/recents")
def filtres_recents(
    utilisateur: Utilisateur = Depends(get_utilisateur_courant),
    db: Session = Depends(get_db),
):
    historique = filter_service.derniers_filtres(db, utilisateur.id)
    return [
        {
            "id": h.id,
            "budget_max": h.budget_max,
            "surface_min": h.surface_min,
            "surface_max": h.surface_max,
            "localisation": h.localisation,
            "source": h.source,
            "date_utilisation": h.date_utilisation,
        }
        for h in historique
    ]
