"""
Script para inicializar la base de datos con datos de ejemplo
Ejecutar: python init_db.py
"""
from app import app, db
from models import Aula

def init_database():
    """Crear tablas e insertar datos de ejemplo"""
    with app.app_context():
        print("🔄 Creando tablas en la base de datos...")
        db.create_all()
        
        # Verificar si ya hay datos
        if Aula.query.first():
            print("⚠️  La base de datos ya contiene datos. No se insertarán datos de ejemplo.")
            return
        
        print("📝 Insertando datos de ejemplo...")
        
        # Datos de ejemplo
        aulas_ejemplo = [
            Aula(nombre="Aula 101", capacidad=40, tipo="Teoría", 
                 descripcion="Aula teórica principal del primer piso"),
            Aula(nombre="Aula 102", capacidad=35, tipo="Teoría",
                 descripcion="Aula teórica con proyector multimedia"),
            Aula(nombre="Lab Anatomía", capacidad=25, tipo="Laboratorio",
                 descripcion="Laboratorio equipado para prácticas de anatomía"),
            Aula(nombre="Lab Fisiología", capacidad=20, tipo="Laboratorio",
                 descripcion="Laboratorio con equipos de medición fisiológica"),
            Aula(nombre="Anfiteatro Principal", capacidad=100, tipo="Anfiteatro",
                 descripcion="Anfiteatro para conferencias y eventos grandes"),
            Aula(nombre="Aula 201", capacidad=30, tipo="Teoría",
                 descripcion="Aula teórica del segundo piso"),
            Aula(nombre="Lab Microbiología", capacidad=20, tipo="Laboratorio",
                 descripcion="Laboratorio con microscopios y cultivos"),
        ]
        
        for aula in aulas_ejemplo:
            db.session.add(aula)
        
        db.session.commit()
        
        print("✅ Base de datos inicializada correctamente!")
        print(f"📊 Se insertaron {len(aulas_ejemplo)} aulas de ejemplo.")
        
        # Mostrar aulas creadas
        print("\n📋 Aulas registradas:")
        for aula in Aula.query.all():
            print(f"  - {aula.nombre} ({aula.tipo}) - Capacidad: {aula.capacidad}")

if __name__ == '__main__':
    init_database()
