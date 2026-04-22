import os
import json
from datetime import datetime
import random

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'outbreak_model.json')

FEATURES = [
    'turbidity', 'chlorophyll', 'nitrates', 'sulphates', 'ph',
    'dissolved_oxygen', 'tss', 'diarrhea', 'vomiting', 'fever',
    'abdominal_pain', 'dehydration', 'people_affected'
]

CATEGORY_BINS = ['Low', 'Medium', 'High']


def simulate_training_data(n=600):
    """Generate synthetic training data for model training"""
    training_samples = []
    random.seed(42)
    
    for _ in range(n):
        sample = {
            'turbidity': random.uniform(0, 100),
            'chlorophyll': random.uniform(0, 50),
            'nitrates': random.uniform(0, 100),
            'sulphates': random.uniform(0, 80),
            'ph': random.uniform(5, 9),
            'dissolved_oxygen': random.uniform(2, 12),
            'tss': random.uniform(0, 200),
            'diarrhea': random.randint(0, 1),
            'vomiting': random.randint(0, 1),
            'fever': random.randint(0, 1),
            'abdominal_pain': random.randint(0, 1),
            'dehydration': random.randint(0, 1),
            'people_affected': random.randint(1, 10)
        }
        
        # Calculate risk score
        risk_score = (
            sample['turbidity'] * 0.2 + 
            sample['chlorophyll'] * 0.15 + 
            sample['nitrates'] * 0.12 +
            (9 - sample['ph']) * 2 + 
            (8 - sample['dissolved_oxygen']) * 1.5 + 
            sample['tss'] * 0.1 +
            (sample['diarrhea'] + sample['vomiting'] + sample['fever'] + 
             sample['abdominal_pain'] + sample['dehydration']) * 10 + 
            sample['people_affected'] * 4
        )
        
        sample['risk_score'] = risk_score
        training_samples.append(sample)
    
    return training_samples


def train_model():
    """Train the model (generates and saves synthetic model data)"""
    training_data = simulate_training_data()
    
    # Calculate thresholds from training data
    risk_scores = [s['risk_score'] for s in training_data]
    risk_scores.sort()
    
    # Use percentiles as thresholds
    low_threshold = risk_scores[len(risk_scores) // 3]
    high_threshold = risk_scores[2 * len(risk_scores) // 3]
    
    model_data = {
        'type': 'rule_based_classifier',
        'features': FEATURES,
        'low_threshold': low_threshold,
        'high_threshold': high_threshold,
        'trained_at': datetime.now().isoformat(),
        'sample_count': len(training_data)
    }
    
    # Save model
    with open(MODEL_PATH, 'w') as f:
        json.dump(model_data, f, indent=2)
    
    return model_data


def load_model():
    """Load the model or train if doesn't exist"""
    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, 'r') as f:
            return json.load(f)
    return train_model()


def calculate_risk_score(features):
    """Calculate risk score based on input features"""
    feature_vector = {name: features.get(name, 0) for name in FEATURES}
    
    risk_score = (
        feature_vector['turbidity'] * 0.2 + 
        feature_vector['chlorophyll'] * 0.15 + 
        feature_vector['nitrates'] * 0.12 +
        (9 - feature_vector['ph']) * 2 + 
        (8 - feature_vector['dissolved_oxygen']) * 1.5 + 
        feature_vector['tss'] * 0.1 +
        (feature_vector['diarrhea'] + feature_vector['vomiting'] + feature_vector['fever'] + 
         feature_vector['abdominal_pain'] + feature_vector['dehydration']) * 10 + 
        feature_vector['people_affected'] * 4
    )
    
    return risk_score


def predict_risk(model_data, features):
    """Predict risk category and probability"""
    risk_score = calculate_risk_score(features)
    
    low_threshold = model_data.get('low_threshold', 80)
    high_threshold = model_data.get('high_threshold', 130)
    
    # Determine category
    if risk_score <= low_threshold:
        category = 'Low'
        probability = 0.8 - (risk_score / low_threshold) * 0.3 if risk_score > 0 else 0.95
    elif risk_score <= high_threshold:
        category = 'Medium'
        score_normalized = (risk_score - low_threshold) / (high_threshold - low_threshold)
        probability = 0.5 + score_normalized * 0.4
    else:
        category = 'High'
        probability = 0.8 + min((risk_score - high_threshold) / 100, 0.2)
    
    # Ensure probability is in [0, 1]
    probability = min(max(probability, 0.1), 0.99)
    
    return category, probability
