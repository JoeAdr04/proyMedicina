from flask import Flask, jsonify, request
from flask_cors import CORS
from config import Config
from models import db, Aula

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

# Inicializar base de datos
db.init_app(app)

# Crear tablas si no existen
with app.app_context():
    db.create_all()

@app.route('/')
def home():
    return jsonify({
        "mensaje": "API de Gestión de Aulas - Medicina",
        "version": "2.0 - PostgreSQL",
        "base_datos": "conectada"
    })

@app.route('/api/aulas', methods=['GET'])
def get_aulas():
    """Obtener todas las aulas activas"""
    try:
        aulas = Aula.query.filter_by(activa=True).all()
        return jsonify([aula.to_dict() for aula in aulas]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/aulas/<int:id>', methods=['GET'])
def get_aula(id):
    """Obtener un aula específica por ID"""
    try:
        aula = Aula.query.get(id)
        if aula and aula.activa:
            return jsonify(aula.to_dict()), 200
        return jsonify({"error": "Aula no encontrada"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/aulas', methods=['POST'])
def create_aula():
    """Crear una nueva aula"""
    try:
        data = request.json
        
        # Validar datos requeridos
        if not data.get('nombre') or not data.get('capacidad') or not data.get('tipo'):
            return jsonify({"error": "Faltan campos obligatorios: nombre, capacidad, tipo"}), 400
        
        # Verificar si ya existe un aula con ese nombre
        aula_existe = Aula.query.filter_by(nombre=data['nombre']).first()
        if aula_existe:
            return jsonify({"error": "Ya existe un aula con ese nombre"}), 400
        
        # Crear nueva aula
        nueva_aula = Aula(
            nombre=data['nombre'],
            capacidad=data['capacidad'],
            tipo=data['tipo'],
            descripcion=data.get('descripcion', '')
        )
        
        db.session.add(nueva_aula)
        db.session.commit()
        
        return jsonify(nueva_aula.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/api/aulas/<int:id>', methods=['PUT'])
def update_aula(id):
    """Actualizar un aula existente"""
    try:
        aula = Aula.query.get(id)
        if not aula:
            return jsonify({"error": "Aula no encontrada"}), 404
        
        data = request.json
        
        # Actualizar campos
        if 'nombre' in data:
            aula.nombre = data['nombre']
        if 'capacidad' in data:
            aula.capacidad = data['capacidad']
        if 'tipo' in data:
            aula.tipo = data['tipo']
        if 'descripcion' in data:
            aula.descripcion = data['descripcion']
        if 'activa' in data:
            aula.activa = data['activa']
        
        db.session.commit()
        return jsonify(aula.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/api/aulas/<int:id>', methods=['DELETE'])
def delete_aula(id):
    """Eliminar (desactivar) un aula"""
    try:
        aula = Aula.query.get(id)
        if not aula:
            return jsonify({"error": "Aula no encontrada"}), 404
        
        # Soft delete: marcar como inactiva en lugar de eliminar
        aula.activa = False
        db.session.commit()
        
        return jsonify({"mensaje": "Aula desactivada exitosamente"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
