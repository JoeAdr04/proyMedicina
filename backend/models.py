from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Aula(db.Model):
    """Modelo para aulas y laboratorios"""
    __tablename__ = 'aulas'
    
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), nullable=False, unique=True)
    capacidad = db.Column(db.Integer, nullable=False)
    tipo = db.Column(db.String(50), nullable=False)  # Teoría, Laboratorio, Anfiteatro
    descripcion = db.Column(db.Text, nullable=True)
    activa = db.Column(db.Boolean, default=True)
    fecha_creacion = db.Column(db.DateTime, default=datetime.utcnow)
    fecha_actualizacion = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relación con reservas (para futuras implementaciones)
    # reservas = db.relationship('Reserva', backref='aula', lazy=True)
    
    def to_dict(self):
        """Convertir el objeto a diccionario para JSON"""
        return {
            'id': self.id,
            'nombre': self.nombre,
            'capacidad': self.capacidad,
            'tipo': self.tipo,
            'descripcion': self.descripcion,
            'activa': self.activa,
            'fecha_creacion': self.fecha_creacion.isoformat() if self.fecha_creacion else None,
            'fecha_actualizacion': self.fecha_actualizacion.isoformat() if self.fecha_actualizacion else None
        }
    
    def __repr__(self):
        return f'<Aula {self.nombre}>'


# Modelo adicional para futuras implementaciones
class Reserva(db.Model):
    """Modelo para reservas de aulas (implementación futura)"""
    __tablename__ = 'reservas'
    
    id = db.Column(db.Integer, primary_key=True)
    aula_id = db.Column(db.Integer, db.ForeignKey('aulas.id'), nullable=False)
    docente = db.Column(db.String(100), nullable=False)
    materia = db.Column(db.String(100), nullable=False)
    fecha = db.Column(db.Date, nullable=False)
    hora_inicio = db.Column(db.Time, nullable=False)
    hora_fin = db.Column(db.Time, nullable=False)
    observaciones = db.Column(db.Text, nullable=True)
    fecha_creacion = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convertir el objeto a diccionario para JSON"""
        return {
            'id': self.id,
            'aula_id': self.aula_id,
            'docente': self.docente,
            'materia': self.materia,
            'fecha': self.fecha.isoformat() if self.fecha else None,
            'hora_inicio': self.hora_inicio.isoformat() if self.hora_inicio else None,
            'hora_fin': self.hora_fin.isoformat() if self.hora_fin else None,
            'observaciones': self.observaciones,
            'fecha_creacion': self.fecha_creacion.isoformat() if self.fecha_creacion else None
        }
    
    def __repr__(self):
        return f'<Reserva {self.materia} - {self.fecha}>'
