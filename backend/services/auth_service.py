"""
Service d'authentification - logique metier.
"""

from datetime import datetime, timedelta
from typing import Optional

import bcrypt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from database import get_db
from models import Utilisateur

SECRET_KEY = "pollen-secret-change-in-production-2026"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 12

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

UTILISATEURS_PAR_DEFAUT = [
    {
        "nom_complet": "Mehdi Benjelloun",
        "login": "admin",
        "email": "admin@jardins-orangers.ma",
        "mot_de_passe": "admin123",
    },
    {
        "nom_complet": "Sara El Idrissi",
        "login": "sara",
        "email": "sara@jardins-orangers.ma",
        "mot_de_passe": "sara123",
    },
]


def hasher_mot_de_passe(mot_de_passe: str) -> str:
    pwd_bytes = mot_de_passe.encode("utf-8")[:72]
    return bcrypt.hashpw(pwd_bytes, bcrypt.gensalt()).decode("utf-8")


def verifier_mot_de_passe(clair: str, hash_: str) -> bool:
    try:
        pwd_bytes = clair.encode("utf-8")[:72]
        return bcrypt.checkpw(pwd_bytes, hash_.encode("utf-8"))
    except Exception:
        return False


def initialiser_utilisateurs_par_defaut(db: Session) -> int:
    if db.query(Utilisateur).count() > 0:
        return 0

    for donnees in UTILISATEURS_PAR_DEFAUT:
        db.add(
            Utilisateur(
                nom_complet=donnees["nom_complet"],
                login=donnees["login"],
                email=donnees["email"],
                mot_de_passe_hash=hasher_mot_de_passe(donnees["mot_de_passe"]),
                role="administrateur",
                est_actif=True,
            )
        )

    db.commit()
    return len(UTILISATEURS_PAR_DEFAUT)


def creer_jeton(utilisateur_id: int, login: str) -> str:
    expire = datetime.utcnow() + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    payload = {"sub": str(utilisateur_id), "login": login, "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decoder_jeton(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None


def authentifier(db: Session, login: str, mot_de_passe: str) -> Optional[Utilisateur]:
    identifiant = login.strip()
    email_normalise = identifiant.lower()
    utilisateur = (
        db.query(Utilisateur)
        .filter(
            or_(
                Utilisateur.login == identifiant,
                func.lower(Utilisateur.email) == email_normalise,
            )
        )
        .first()
    )
    if not utilisateur or not utilisateur.est_actif:
        return None
    if not verifier_mot_de_passe(mot_de_passe, utilisateur.mot_de_passe_hash):
        return None
    utilisateur.derniere_connexion = datetime.utcnow()
    db.commit()
    return utilisateur


def get_utilisateur_courant(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> Utilisateur:
    erreur = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Identifiants invalides ou session expiree.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decoder_jeton(token)
    if not payload:
        raise erreur
    user_id = payload.get("sub")
    if not user_id:
        raise erreur
    utilisateur = db.query(Utilisateur).filter(Utilisateur.id == int(user_id)).first()
    if not utilisateur or not utilisateur.est_actif:
        raise erreur
    return utilisateur
