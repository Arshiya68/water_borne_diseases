from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class Report(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    village = db.Column(db.String(120), nullable=False)
    user_name = db.Column(db.String(120), nullable=False)
    water_source = db.Column(db.String(60), nullable=False)
    symptoms = db.Column(db.Text, nullable=False)
    people_affected = db.Column(db.Integer, nullable=False, default=1)
    water_quality = db.Column(db.Text, nullable=False)
    role = db.Column(db.String(40), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'created_at': self.created_at.isoformat(),
            'village': self.village,
            'user_name': self.user_name,
            'water_source': self.water_source,
            'symptoms': json.loads(self.symptoms),
            'people_affected': self.people_affected,
            'water_quality': json.loads(self.water_quality),
            'role': self.role,
        }

    def to_model_input(self):
        water_quality = json.loads(self.water_quality)
        symptoms = json.loads(self.symptoms)
        return {
            'turbidity': float(water_quality.get('turbidity', 0)),
            'chlorophyll': float(water_quality.get('chlorophyll', 0)),
            'nitrates': float(water_quality.get('nitrates', 0)),
            'sulphates': float(water_quality.get('sulphates', 0)),
            'ph': float(water_quality.get('ph', 7)),
            'dissolved_oxygen': float(water_quality.get('dissolved_oxygen', 6)),
            'tss': float(water_quality.get('tss', 0)),
            'diarrhea': int(symptoms.get('diarrhea', 0)),
            'vomiting': int(symptoms.get('vomiting', 0)),
            'fever': int(symptoms.get('fever', 0)),
            'abdominal_pain': int(symptoms.get('abdominal_pain', 0)),
            'dehydration': int(symptoms.get('dehydration', 0)),
            'people_affected': int(self.people_affected),
        }

    def __init__(self, village, user_name, water_source, symptoms, people_affected, water_quality, role):
        self.village = village
        self.user_name = user_name
        self.water_source = water_source
        self.symptoms = json.dumps(symptoms)
        self.people_affected = people_affected
        self.water_quality = json.dumps(water_quality)
        self.role = role

class Diagnosis(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    village = db.Column(db.String(120), nullable=False)
    patient_name = db.Column(db.String(120), nullable=False)
    confirmed_disease = db.Column(db.String(120), nullable=False)
    verified_by = db.Column(db.String(120), nullable=False)
    notes = db.Column(db.Text, nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'created_at': self.created_at.isoformat(),
            'village': self.village,
            'patient_name': self.patient_name,
            'confirmed_disease': self.confirmed_disease,
            'verified_by': self.verified_by,
            'notes': self.notes,
        }

def init_db(app):
    db.init_app(app)
    with app.app_context():
        db.create_all()
