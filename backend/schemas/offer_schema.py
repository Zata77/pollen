"""
Schémas Pydantic pour les Offres — Couche BASE DE DONNÉES.
"""

from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List
from datetime import datetime


class ImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    chemin_image: str


class OffreBase(BaseModel):
    nom: str = Field(..., min_length=2, max_length=200)
    source: str = Field(..., pattern="^(client_direct|courtier)$")
    nom_contact: Optional[str] = None
    telephone_contact: Optional[str] = None
    prix: float = Field(..., gt=0)
    surface: float = Field(..., gt=0)
    adresse: Optional[str] = None
    ville: Optional[str] = None
    quartier: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    notes: Optional[str] = None
    date_validite: Optional[datetime] = None


class OffreCreate(OffreBase):
    pass


class OffreUpdate(BaseModel):
    nom: Optional[str] = None
    source: Optional[str] = None
    nom_contact: Optional[str] = None
    telephone_contact: Optional[str] = None
    prix: Optional[float] = None
    surface: Optional[float] = None
    adresse: Optional[str] = None
    ville: Optional[str] = None
    quartier: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    notes: Optional[str] = None
    statut: Optional[str] = None
    date_validite: Optional[datetime] = None


class OffreOut(OffreBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    reference_unique: str
    prix_m2: float
    statut: str
    date_enregistrement: datetime
    images: List[ImageOut] = []
