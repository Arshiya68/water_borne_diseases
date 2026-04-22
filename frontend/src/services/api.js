const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:5000/api'

export async function submitReport(payload) {
  const response = await fetch(`${API_BASE}/report`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  })
  return response.json()
}

export async function submitVerification(payload) {
  const response = await fetch(`${API_BASE}/verify`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  })
  return response.json()
}

export async function fetchDashboard() {
  const response = await fetch(`${API_BASE}/dashboard`)
  return response.json()
}

export async function fetchPredictions() {
  const response = await fetch(`${API_BASE}/predict`)
  return response.json()
}

export async function triggerAlert(payload) {
  const response = await fetch(`${API_BASE}/alerts/trigger`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  })
  return response.json()
}
