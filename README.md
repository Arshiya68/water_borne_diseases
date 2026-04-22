# Waterborne Disease Early Monitoring Web App

This project implements a smart monitoring system for waterborne disease outbreak risk prediction, following the requested roadmap.

## Features

- Collect water quality parameters and community health reports
- Role-based interface for villagers, ASHA workers, and officials
- ML model for outbreak risk prediction using mixed water and symptom data
- SMS alert integration stub with Twilio
- Responsive React frontend and Flask backend

## Run locally

### Backend

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. Run the Flask server:
   ```bash
   python app.py
   ```

### Frontend

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm run dev
   ```

## Notes

- The backend uses SQLite for local development.
- ML model training and prediction are set up in `backend/ml_model.py`.
- The SMS alert system is configured for Twilio in `backend/utils.py` and can be enabled with environment variables.
