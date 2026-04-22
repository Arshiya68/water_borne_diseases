import { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { fetchDashboard, fetchPredictions, submitReport, submitVerification, triggerAlert } from './services/api'
import { ReportForm, VerificationForm } from './components/Forms'
import { OutbreakMap } from './components/Map'
import { HomePage } from './pages/Home'
import { AnalyticsPage } from './pages/Analytics'
import { VillagesPage } from './pages/Villages'

function App() {
  const [role, setRole] = useState('visitor')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [dashboard, setDashboard] = useState(null)
  const [predictions, setPredictions] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    loadDashboard()
    loadPredictions()
  }, [])

  async function loadDashboard() {
    try {
      const data = await fetchDashboard()
      if (data.status === 'success') setDashboard(data.summary)
    } catch (err) {
      console.error('Error loading dashboard:', err)
    }
  }

  async function loadPredictions() {
    try {
      const data = await fetchPredictions()
      if (data.status === 'success') setPredictions(data.predictions)
    } catch (err) {
      console.error('Error loading predictions:', err)
    }
  }

  async function handleSubmitReport(payload) {
    setLoading(true)
    try {
      const result = await submitReport(payload)
      setMessage(result.message || 'Report submitted successfully!')
      loadPredictions()
      loadDashboard()
    } catch (err) {
      setMessage('Error submitting report: ' + err.message)
    }
    setLoading(false)
  }

  async function handleSubmitVerification(payload) {
    setLoading(true)
    try {
      const result = await submitVerification(payload)
      setMessage(result.message || 'Verification submitted successfully!')
      loadDashboard()
    } catch (err) {
      setMessage('Error submitting verification: ' + err.message)
    }
    setLoading(false)
  }

  async function handleTriggerAlert() {
    const latest = predictions[0]
    if (!latest) {
      setMessage('No predictions available to alert.')
      return
    }
    setLoading(true)
    try {
      const result = await triggerAlert({ village: latest.village, category: latest.category })
      setMessage(result.message || 'Alert sent successfully!')
    } catch (err) {
      setMessage('Error sending alert: ' + err.message)
    }
    setLoading(false)
  }

  return (
    <div className="app-wrapper">
      <nav className="main-nav">
        <div className="nav-brand">
          <h1>🌊 Waterborne Monitor</h1>
        </div>
        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          {role === 'visitor' && (
            <>
              <button className="nav-btn" onClick={() => { setRole('villager'); navigate('/report') }}>Villager</button>
              <button className="nav-btn" onClick={() => { setRole('asha'); navigate('/verify') }}>ASHA</button>
              <button className="nav-btn" onClick={() => { setRole('official'); navigate('/dashboard') }}>Official</button>
            </>
          )}
          {role !== 'visitor' && (
            <>
              <Link to={role === 'villager' ? '/report' : role === 'asha' ? '/verify' : '/dashboard'} className="nav-link">Role Hub</Link>
              <Link to="/analytics" className="nav-link">Analytics</Link>
              <Link to="/villages" className="nav-link">Villages</Link>
              <button className="nav-btn" onClick={() => { setRole('visitor'); navigate('/') }}>Logout</button>
            </>
          )}
        </div>
      </nav>

      <div className="container">
        {message && (
          <div className="alert-banner">
            <p>{message}</p>
            <button onClick={() => setMessage('')}>×</button>
          </div>
        )}

        <Routes>
          <Route path="/" element={<HomePage />} />
          
          <Route path="/report" element={
            role === 'villager' ? (
              <div className="panel">
                <h2>Submit Community Symptom Report</h2>
                <ReportForm onSubmit={handleSubmitReport} loading={loading} />
              </div>
            ) : (
              <div className="panel">
                <p>Please select Villager role to access this page.</p>
              </div>
            )
          } />

          <Route path="/verify" element={
            role === 'asha' ? (
              <div className="panel">
                <h2>ASHA Verification Form</h2>
                <VerificationForm onSubmit={handleSubmitVerification} loading={loading} />
              </div>
            ) : (
              <div className="panel">
                <p>Please select ASHA role to access this page.</p>
              </div>
            )
          } />

          <Route path="/dashboard" element={
            role === 'official' ? (
              <div>
                <div className="panel">
                  <h2>Official Dashboard</h2>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <h3>{dashboard?.total_reports ?? 0}</h3>
                      <p>Total Reports</p>
                    </div>
                    <div className="stat-card">
                      <h3>{dashboard?.total_diagnoses ?? 0}</h3>
                      <p>Confirmed Cases</p>
                    </div>
                    <div className="stat-card">
                      <h3>{predictions.length}</h3>
                      <p>Villages Monitored</p>
                    </div>
                    <div className="stat-card">
                      <h3>{predictions.filter(p => p.category === 'High').length}</h3>
                      <p>High-Risk Areas</p>
                    </div>
                  </div>
                </div>

                <div className="panel">
                  <h2>Outbreak Hotspot Map</h2>
                  <OutbreakMap predictions={predictions} />
                </div>

                <div className="panel">
                  <h2>Risk Predictions</h2>
                  <div className="predictions-list">
                    {predictions.length === 0 ? (
                      <p>No predictions available yet.</p>
                    ) : (
                      predictions.map((pred) => (
                        <div key={pred.id} className="prediction-item">
                          <div className="prediction-info">
                            <h3>{pred.village}</h3>
                            <p>{new Date(pred.reported_at).toLocaleDateString()}</p>
                          </div>
                          <div className="prediction-risk">
                            <span className={`risk-badge risk-${pred.category.toLowerCase()}`}>{pred.category}</span>
                            <span className="risk-prob">{Math.round(pred.probability * 100)}%</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="panel">
                  <button onClick={handleTriggerAlert} className="primary" disabled={loading}>
                    {loading ? 'Sending...' : '🚨 Send Alert for Hotspot'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="panel">
                <p>Please select Official role to access this page.</p>
              </div>
            )
          } />

          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/villages" element={<VillagesPage />} />
        </Routes>
      </div>

      <footer>
        <p>Waterborne Outbreak Early Detection System | Protecting Rural Communities 🌍</p>
      </footer>
    </div>
  )
}

export default App
