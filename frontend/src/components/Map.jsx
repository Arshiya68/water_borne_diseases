import React, { useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'

const villageCoordinates = {
  'Sharma Nagar': [19.076, 72.877],
  'Patel Village': [19.110, 72.855],
  'Singh Colony': [19.060, 72.895],
  'Kumar Town': [19.090, 72.820],
  'Panchayat Ward': [19.040, 72.910],
}

function getRiskColor(category) {
  switch (category) {
    case 'Low':
      return '#48db9e'
    case 'Medium':
      return '#ffbd51'
    case 'High':
      return '#ff6b6b'
    default:
      return '#4ea1ff'
  }
}

function createCustomIcon(category) {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background-color: ${getRiskColor(category)}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">📍</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  })
}

export function OutbreakMap({ predictions, villages }) {
  const [center] = useState([19.076, 72.877])
  const [zoom] = useState(11)

  return (
    <div className="map-container">
      <MapContainer center={center} zoom={zoom} style={{ height: '500px', borderRadius: '16px' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap contributors' />
        {predictions?.map(pred => {
          const coords = villageCoordinates[pred.village] || center
          return (
            <Marker key={pred.id} position={coords} icon={createCustomIcon(pred.category)}>
              <Popup>
                <div>
                  <strong>{pred.village}</strong>
                  <p>Risk: {pred.category}</p>
                  <p>Probability: {Math.round(pred.probability * 100)}%</p>
                  <p>{new Date(pred.reported_at).toLocaleDateString()}</p>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
