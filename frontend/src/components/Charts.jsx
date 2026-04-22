import React, { useEffect, useState } from 'react'
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2'
import Chart from 'chart.js/auto'

export function Dashboard({ data }) {
  const [timelineData, setTimelineData] = useState(null)

  useEffect(() => {
    if (data?.timeline) {
      const dates = Object.keys(data.timeline).sort()
      const reports = dates.map(d => data.timeline[d].reports || 0)
      const affected = dates.map(d => data.timeline[d].affected || 0)
      setTimelineData({
        labels: dates,
        datasets: [
          {
            label: 'Reports',
            data: reports,
            borderColor: 'rgba(74, 161, 255, 1)',
            backgroundColor: 'rgba(74, 161, 255, 0.1)',
            tension: 0.4,
          },
          {
            label: 'People Affected',
            data: affected,
            borderColor: 'rgba(255, 107, 107, 1)',
            backgroundColor: 'rgba(255, 107, 107, 0.1)',
            tension: 0.4,
          },
        ],
      })
    }
  }, [data])

  if (!timelineData) return <p>Loading dashboard...</p>

  return (
    <div className="chart-container">
      <h3>Outbreak Timeline (Last 30 Days)</h3>
      <Line data={timelineData} options={{ responsive: true, maintainAspectRatio: false }} height={300} />
    </div>
  )
}

export function SymptomChart({ symptoms }) {
  if (!symptoms) return <p>No symptom data available.</p>

  const data = {
    labels: Object.keys(symptoms).map(k => k.replace('_', ' ')),
    datasets: [
      {
        label: 'Reported Cases',
        data: Object.values(symptoms),
        backgroundColor: [
          'rgba(74, 161, 255, 0.8)',
          'rgba(255, 189, 81, 0.8)',
          'rgba(255, 107, 107, 0.8)',
          'rgba(136, 231, 168, 0.8)',
          'rgba(200, 155, 255, 0.8)',
        ],
      },
    ],
  }

  return (
    <div className="chart-container">
      <h3>Symptom Distribution</h3>
      <Bar data={data} options={{ responsive: true, maintainAspectRatio: false }} height={250} />
    </div>
  )
}

export function WaterQualityChart({ waterQuality }) {
  if (!waterQuality) return <p>No water quality data available.</p>

  const metrics = Object.keys(waterQuality)
  const data = {
    labels: metrics,
    datasets: [
      {
        label: 'Average Values',
        data: metrics.map(m => waterQuality[m]?.avg || 0),
        backgroundColor: 'rgba(74, 161, 255, 0.6)',
        borderColor: 'rgba(74, 161, 255, 1)',
        borderWidth: 2,
      },
    ],
  }

  return (
    <div className="chart-container">
      <h3>Water Quality Parameters</h3>
      <Bar data={data} options={{ responsive: true, maintainAspectRatio: false }} height={250} />
    </div>
  )
}

export function RiskDistribution({ predictions }) {
  if (!predictions || predictions.length === 0) return <p>No prediction data available.</p>

  const riskCounts = { Low: 0, Medium: 0, High: 0 }
  predictions.forEach(p => {
    riskCounts[p.category] = (riskCounts[p.category] || 0) + 1
  })

  const data = {
    labels: Object.keys(riskCounts),
    datasets: [
      {
        label: 'Villages by Risk Level',
        data: Object.values(riskCounts),
        backgroundColor: ['rgba(136, 231, 168, 0.8)', 'rgba(255, 189, 81, 0.8)', 'rgba(255, 107, 107, 0.8)'],
      },
    ],
  }

  return (
    <div className="chart-container">
      <h3>Risk Distribution</h3>
      <Doughnut data={data} options={{ responsive: true, maintainAspectRatio: false }} height={250} />
    </div>
  )
}
