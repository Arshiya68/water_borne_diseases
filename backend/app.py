from flask import Flask, request, jsonify
from flask_cors import CORS
from sqlalchemy.exc import IntegrityError
from datetime import datetime, timedelta
from models import init_db, db, Report, Diagnosis
from ml_model import load_model, predict_risk, train_model
from utils import send_alert_sms
from dotenv import load_dotenv
import os
import json

load_dotenv()

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///app.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
CORS(app)
init_db(app)

model_data = load_model()

@app.route('/api/report', methods=['POST'])
def submit_report():
    data = request.json or {}
    try:
        report = Report(
            village=data.get('village', 'Unknown'),
            user_name=data.get('user_name', 'Anonymous'),
            water_source=data.get('water_source'),
            symptoms=data.get('symptoms', {}),
            people_affected=data.get('people_affected', 1),
            water_quality=data.get('water_quality', {}),
            role='villager'
        )
        db.session.add(report)
        db.session.commit()
        return jsonify({'status': 'success', 'message': 'Report saved successfully.'}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'status': 'error', 'message': 'Invalid report data.'}), 400

@app.route('/api/verify', methods=['POST'])
def verify_case():
    data = request.json or {}
    try:
        diagnosis = Diagnosis(
            village=data.get('village', 'Unknown'),
            patient_name=data.get('patient_name', 'Unknown'),
            confirmed_disease=data.get('confirmed_disease'),
            verified_by=data.get('verified_by', 'ASHA Worker'),
            notes=data.get('notes', ''),
        )
        db.session.add(diagnosis)
        db.session.commit()
        return jsonify({'status': 'success', 'message': 'Diagnosis saved successfully.'}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'status': 'error', 'message': 'Invalid diagnosis data.'}), 400

@app.route('/api/predict', methods=['GET'])
def outbreak_prediction():
    reports = Report.query.order_by(Report.created_at.desc()).limit(10).all()
    predictions = []
    for report in reports:
        props = report.to_model_input()
        category, probability = predict_risk(model_data, props)
        predictions.append({
            'id': report.id,
            'village': report.village,
            'category': category,
            'probability': probability,
            'reported_at': report.created_at.isoformat()
        })
    return jsonify({'status': 'success', 'predictions': predictions})

@app.route('/api/alerts/trigger', methods=['POST'])
def trigger_alerts():
    data = request.json or {}
    village = data.get('village', 'Unknown')
    category = data.get('category', 'High')
    message = f"Alert: Possible {category.lower()} outbreak detected in {village}. Please boil water and seek medical help."
    send_alert_sms(message)
    return jsonify({'status': 'success', 'message': 'Alert triggered.'})

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    total_reports = Report.query.count()
    total_diagnoses = Diagnosis.query.count()
    latest_reports = [report.to_dict() for report in Report.query.order_by(Report.created_at.desc()).limit(5).all()]
    return jsonify({
        'status': 'success',
        'summary': {
            'total_reports': total_reports,
            'total_diagnoses': total_diagnoses,
            'latest_reports': latest_reports,
        }
    })

@app.route('/api/analytics/villages', methods=['GET'])
def village_analytics():
    villages = db.session.query(Report.village).distinct().all()
    analytics = []
    for (village,) in villages:
        reports = Report.query.filter_by(village=village).all()
        diagnoses = Diagnosis.query.filter_by(village=village).all()
        total_affected = sum(r.people_affected for r in reports) if reports else 0
        water_quality_avg = {}
        if reports:
            for key in ['turbidity', 'chlorophyll', 'nitrates', 'sulphates', 'ph', 'dissolved_oxygen', 'tss']:
                values = []
                for report in reports:
                    wq = json.loads(report.water_quality)
                    if key in wq:
                        values.append(float(wq[key]))
                water_quality_avg[key] = sum(values) / len(values) if values else 0
        analytics.append({
            'village': village,
            'total_reports': len(reports),
            'total_diagnoses': len(diagnoses),
            'total_affected': total_affected,
            'water_quality_avg': water_quality_avg,
        })
    return jsonify({'status': 'success', 'villages': analytics})

@app.route('/api/analytics/timeline', methods=['GET'])
def timeline_analytics():
    days = request.args.get('days', default=30, type=int)
    start_date = datetime.utcnow() - timedelta(days=days)
    reports = Report.query.filter(Report.created_at >= start_date).all()
    diagnoses = Diagnosis.query.filter(Diagnosis.created_at >= start_date).all()
    timeline = {}
    for report in reports:
        date_key = report.created_at.strftime('%Y-%m-%d')
        if date_key not in timeline:
            timeline[date_key] = {'reports': 0, 'diagnoses': 0, 'affected': 0}
        timeline[date_key]['reports'] += 1
        timeline[date_key]['affected'] += report.people_affected
    for diagnosis in diagnoses:
        date_key = diagnosis.created_at.strftime('%Y-%m-%d')
        if date_key not in timeline:
            timeline[date_key] = {'reports': 0, 'diagnoses': 0, 'affected': 0}
        timeline[date_key]['diagnoses'] += 1
    return jsonify({'status': 'success', 'timeline': timeline})

@app.route('/api/analytics/symptoms', methods=['GET'])
def symptom_analytics():
    reports = Report.query.all()
    symptom_counts = {'diarrhea': 0, 'vomiting': 0, 'fever': 0, 'abdominal_pain': 0, 'dehydration': 0}
    for report in reports:
        symptoms = json.loads(report.symptoms)
        for symptom, present in symptoms.items():
            if symptom in symptom_counts and present:
                symptom_counts[symptom] += 1
    return jsonify({'status': 'success', 'symptoms': symptom_counts})

@app.route('/api/analytics/water-quality', methods=['GET'])
def water_quality_analytics():
    village = request.args.get('village')
    query = Report.query
    if village:
        query = query.filter_by(village=village)
    reports = query.all()
    wq_data = {key: [] for key in ['turbidity', 'chlorophyll', 'nitrates', 'sulphates', 'ph', 'dissolved_oxygen', 'tss']}
    for report in reports:
        wq = json.loads(report.water_quality)
        for key in wq_data:
            if key in wq:
                wq_data[key].append(float(wq[key]))
    wq_stats = {}
    for key, values in wq_data.items():
        if values:
            wq_stats[key] = {
                'avg': sum(values) / len(values),
                'min': min(values),
                'max': max(values),
                'count': len(values),
            }
    return jsonify({'status': 'success', 'water_quality': wq_stats})

@app.route('/api/train', methods=['POST'])
def train_endpoint():
    train_model()
    return jsonify({'status': 'success', 'message': 'Model retrained successfully.'})

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'timestamp': datetime.utcnow().isoformat()})

if __name__ == '__main__':
    app.run(debug=True)
