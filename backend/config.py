import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Configuración de la aplicación Flask"""
    
    # Clave secreta para sesiones (cambiar en producción)
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    
    # Configuración de PostgreSQL
    # Formato: postgresql://usuario:contraseña@host:puerto/nombre_base_datos
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'postgresql://postgres:postgres@localhost:5432/medicina_db'
    
    # Desactivar tracking de modificaciones (ahorra recursos)
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Modo debug
    DEBUG = True
