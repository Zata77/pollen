"""
Schémas Pydantic pour comparaison et filtrage — Couche BASE DE DONNÉES.
"""

from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List, Dict
from datetime import datetime


# --- Filtrage ---
class FiltreRequest(BaseModel):
    budget_max: Optional[float] = None
    surface_min: Optional[float] = None
    surface_max: Optional[float] = None
    ville: Optional[str] = None
    quartier: Optional[str] = None
    source: Optional[str] = None
    statut: Optional[str] = None
    date_min: Optional[datetime] = None


# --- Comparaison ---
class ComparaisonRequest(BaseModel):
    offre_ids: List[int] = Field(..., min_length=2, max_length=4)
    critere_prioritaire: str = Field(default="PONDERATION_PERSONNALISEE")
    ponderation_personnalisee: Optional[Dict[str, float]] = None
    """
    Pondération personnalisée (somme = 1.0). Clés attendues : ICP, IPG, IFS, SP.
    Exemple : {"ICP": 0.4, "IPG": 0.3, "IFS": 0.2, "SP": 0.1}
    """


class ResultatComparaisonOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    offre_id: int
    reference_unique: str
    nom: str
    prix: float
    surface: float
    prix_m2: float
    ipm: float
    icp: float
    ipg: float
    ifs: float
    iog: float
    score_global: float
    qualificatif: str


class ComparaisonOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    critere_prioritaire: str
    offre_recommandee_id: Optional[int]
    justification: str
    date_comparaison: datetime
    classement: List[ResultatComparaisonOut]
