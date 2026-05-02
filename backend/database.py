"""
Configuration de la base de données.
Couche : BASE DE DONNÉES
Cette couche gère uniquement la connexion et la session de la base SQLite.
Pour migrer vers PostgreSQL, il suffit de changer la valeur de DATABASE_URL.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# === Configuration ===
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "data", "pollen.db")
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

# Pour migrer vers PostgreSQL :
# DATABASE_URL = "postgresql://user:pass@localhost/pollen"
DATABASE_URL = f"sqlite:///{DB_PATH}"

# === Engine ===
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},  # nécessaire pour SQLite
    echo=False,
)

# === Session ===
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# === Base déclarative pour les modèles ===
Base = declarative_base()


def get_db():
    """Dépendance FastAPI pour injection de session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Crée toutes les tables si elles n'existent pas."""
    # Import nécessaire pour que SQLAlchemy connaisse les modèles
    from models import user, offer, comparison, filter_history  # noqa: F401
    Base.metadata.create_all(bind=engine)
