"""
Routes du tableau de bord — Couche INTERFACE API.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from services import dashboard_service
from services.auth_service import get_utilisateur_courant

router = APIRouter(prefix="/api/dashboard", tags=["Tableau de bord"])


@router.get("/kpi")
def kpi(_=Depends(get_utilisateur_courant), db: Session = Depends(get_db)):
    return dashboard_service.kpi_dashboard(db)


@router.get("/graphiques")
def graphiques(_=Depends(get_utilisateur_courant), db: Session = Depends(get_db)):
    return dashboard_service.graphiques(db)


@router.get("/alertes")
def alertes(_=Depends(get_utilisateur_courant), db: Session = Depends(get_db)):
    return dashboard_service.alertes_dashboard(db)
