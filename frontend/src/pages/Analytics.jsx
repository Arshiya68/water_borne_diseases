import React, { useEffect, useState } from 'react'
import { Dashboard, SymptomChart, WaterQualityChart, RiskDistribution } from '../components/Charts'

export function AnalyticsPage() {
  const [timelineData, setTimelineData] = useState(null)
  const [symptomsData, setSymptomsData] = useState(null)
  const [waterData, setWaterData] = useState(null)
  const [predictionsData, setPredictionsData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('http://127.0.0.1:5000/api/analytics/timeline?days=30').then(r => r.json()),
      fetch('http://127.0.0.1:5000/api/analytics/symptoms').then(r => r.json()),
      fetch('http://127.0.0.1:5000/api/analytics/water-quality').then(r => r.json()),
      fetch('http://127.0.0.1:5000/api/predict').then(r => r.json()),
    ]).then(([timeline, symptoms, water, predictions]) => {
      if (timeline.status === 'success') setTimelineData(timeline.timeline)
      if (symptoms.status === 'success') setSymptomsData(symptoms.symptoms)
      if (water.status === 'success') setWaterData(water.water_quality)
      if (predictions.status === 'success') setPredictionsData(predictions.predictions)
      setLoading(false)
    }).catch(err => {
      console.error('Error fetching analytics:', err)
      setLoading(false)
    })
  }, [])

  if (loading) return <div className="panel"><p>Loading analytics...</p></div>

  return (
    <div>
      <div className="panel">
        <h2>Analytics Dashboard</h2>
        <Dashboard data={{ timeline: timelineData }} />
      </div>
      <div className="panel">
        <SymptomChart symptoms={symptomsData} />
      </div>
      <div className="panel">
        <WaterQualityChart waterQuality={waterData} />
      </div>
      <div className="panel">
        <RiskDistribution predictions={predictionsData} />
      </div>
    </div>
  )
}
