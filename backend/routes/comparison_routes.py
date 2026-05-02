"""
Routes de comparaison — Couche INTERFACE API.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from schemas.comparison_schema import ComparaisonRequest
from services import comparison_service
from services.auth_service import get_utilisateur_courant
from models import Utilisateur

router = APIRouter(prefix="/api/comparaisons", tags=["Comparaisons"])


@router.post("")
def comparer(
    requete: ComparaisonRequest,
    utilisateur: Utilisateur = Depends(get_utilisateur_courant),
    db: Session = Depends(get_db),
):
    try:
        comparaison, classement = comparison_service.comparer_offres(
            db, utilisateur.id, requete
        )
    except ValueError as e:
        raise HTTPException(400, str(e))

    return {
        "id": comparaison.id,
        "critere_prioritaire": comparaison.critere_prioritaire,
        "offre_recommandee_id": comparaison.offre_recommandee_id,
        "justification": comparaison.justification,
        "date_comparaison": comparaison.date_comparaison,
        "classement": classement,
    }
