import React from 'react'

export function HomePage() {
  return (
    <div className="panel">
      <h2>Welcome to Waterborne Outbreak Monitor</h2>
      <div className="info-grid">
        <div className="info-card">
          <h3>🌍 For Villagers</h3>
          <p>Report symptoms and water quality concerns to help protect your community from waterborne diseases.</p>
        </div>
        <div className="info-card">
          <h3>👩‍⚕️ For ASHA Workers</h3>
          <p>Verify cases and confirm diagnoses to ensure accurate health data for outbreak prediction.</p>
        </div>
        <div className="info-card">
          <h3>📊 For Officials</h3>
          <p>Monitor outbreaks in real-time, access analytics, and receive alerts for high-risk areas.</p>
        </div>
        <div className="info-card">
          <h3>🔬 For Researchers</h3>
          <p>Analyze trends, export data, and contribute to disease prevention research.</p>
        </div>
      </div>

      <div className="features-section">
        <h3>Key Features</h3>
        <ul className="features-list">
          <li>📱 Easy-to-use mobile and web forms for symptom reporting</li>
          <li>💧 Water quality parameter tracking (satellite + manual)</li>
          <li>🤖 ML-powered outbreak risk prediction</li>
          <li>📍 Interactive maps showing outbreak hotspots</li>
          <li>📈 Real-time analytics and trend visualization</li>
          <li>🚨 SMS alerts for high-risk areas</li>
          <li>👥 Role-based access control</li>
          <li>📊 Data export and reporting tools</li>
        </ul>
      </div>
    </div>
  )
}
