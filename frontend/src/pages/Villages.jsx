import React, { useEffect, useState } from 'react'

export function VillagesPage() {
  const [villages, setVillages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchVillages()
  }, [])

  async function fetchVillages() {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/analytics/villages')
      const data = await response.json()
      if (data.status === 'success') {
        setVillages(data.villages)
      }
    } catch (err) {
      console.error('Error fetching villages:', err)
    }
    setLoading(false)
  }

  if (loading) return <div className="panel"><p>Loading village data...</p></div>
  if (villages.length === 0) return <div className="panel"><p>No village data available yet.</p></div>

  return (
    <div className="panel">
      <h2>Village Analytics</h2>
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Village</th>
              <th>Reports</th>
              <th>Diagnoses</th>
              <th>Affected</th>
              <th>Avg pH</th>
              <th>Avg Turbidity</th>
              <th>Avg DO</th>
            </tr>
          </thead>
          <tbody>
            {villages.map((v, idx) => (
              <tr key={idx}>
                <td><strong>{v.village}</strong></td>
                <td>{v.total_reports}</td>
                <td>{v.total_diagnoses}</td>
                <td>{v.total_affected}</td>
                <td>{v.water_quality_avg.ph?.toFixed(2) || '—'}</td>
                <td>{v.water_quality_avg.turbidity?.toFixed(2) || '—'}</td>
                <td>{v.water_quality_avg.dissolved_oxygen?.toFixed(2) || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
