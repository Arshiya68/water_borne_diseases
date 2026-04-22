import React, { useState } from 'react'

export function ReportForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    village: '',
    user_name: '',
    water_source: 'tap',
    people_affected: 1,
    water_quality: {
      turbidity: 20,
      chlorophyll: 8,
      nitrates: 18,
      sulphates: 15,
      ph: 7.2,
      dissolved_oxygen: 6,
      tss: 45,
    },
    symptoms: {
      diarrhea: false,
      vomiting: false,
      fever: false,
      abdominal_pain: false,
      dehydration: false,
    },
  })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const newErrors = {}
    if (!formData.village.trim()) newErrors.village = 'Village name is required'
    if (!formData.user_name.trim()) newErrors.user_name = 'Reporter name is required'
    if (formData.people_affected < 1) newErrors.people_affected = 'Must affect at least 1 person'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validate()) {
      onSubmit({
        ...formData,
        symptoms: Object.fromEntries(
          Object.entries(formData.symptoms).map(([k, v]) => [k, v ? 1 : 0])
        ),
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-row">
      <label>
        Village name *
        <input
          type="text"
          value={formData.village}
          onChange={(e) => setFormData({ ...formData, village: e.target.value })}
          required
        />
        {errors.village && <span className="error">{errors.village}</span>}
      </label>

      <label>
        Reporter name *
        <input
          type="text"
          value={formData.user_name}
          onChange={(e) => setFormData({ ...formData, user_name: e.target.value })}
          required
        />
        {errors.user_name && <span className="error">{errors.user_name}</span>}
      </label>

      <label>
        Water source
        <select value={formData.water_source} onChange={(e) => setFormData({ ...formData, water_source: e.target.value })}>
          <option value="tap">Tap Water</option>
          <option value="borewell">Borewell</option>
          <option value="river">River</option>
          <option value="pond">Pond</option>
        </select>
      </label>

      <label>
        People affected *
        <input
          type="number"
          min="1"
          value={formData.people_affected}
          onChange={(e) => setFormData({ ...formData, people_affected: Number(e.target.value) })}
          required
        />
        {errors.people_affected && <span className="error">{errors.people_affected}</span>}
      </label>

      <div className="card">
        <strong>Symptoms</strong>
        {Object.entries(formData.symptoms).map(([key, checked]) => (
          <label key={key} className="checkbox-label">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setFormData({ ...formData, symptoms: { ...formData.symptoms, [key]: e.target.checked } })}
            />
            <span>{key.replace('_', ' ')}</span>
          </label>
        ))}
      </div>

      <div className="card">
        <strong>Water quality estimates</strong>
        {Object.entries(formData.water_quality).map(([key, value]) => (
          <label key={key}>
            {key.replace('_', ' ')}
            <input
              type="number"
              step="0.1"
              value={value}
              onChange={(e) => setFormData({ ...formData, water_quality: { ...formData.water_quality, [key]: Number(e.target.value) } })}
            />
          </label>
        ))}
      </div>

      <button type="submit" className="primary" disabled={loading}>
        {loading ? 'Sending...' : 'Send Report'}
      </button>
    </form>
  )
}

export function VerificationForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    village: '',
    patient_name: '',
    confirmed_disease: 'cholera',
    verified_by: 'ASHA Worker',
    notes: '',
  })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const newErrors = {}
    if (!formData.village.trim()) newErrors.village = 'Village name is required'
    if (!formData.patient_name.trim()) newErrors.patient_name = 'Patient name is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validate()) {
      onSubmit(formData)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-row">
      <label>
        Village name *
        <input
          type="text"
          value={formData.village}
          onChange={(e) => setFormData({ ...formData, village: e.target.value })}
          required
        />
        {errors.village && <span className="error">{errors.village}</span>}
      </label>

      <label>
        Patient name *
        <input
          type="text"
          value={formData.patient_name}
          onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
          required
        />
        {errors.patient_name && <span className="error">{errors.patient_name}</span>}
      </label>

      <label>
        Confirmed disease
        <select value={formData.confirmed_disease} onChange={(e) => setFormData({ ...formData, confirmed_disease: e.target.value })}>
          <option value="cholera">Cholera</option>
          <option value="typhoid">Typhoid</option>
          <option value="dysentery">Dysentery</option>
          <option value="hepatitis">Hepatitis A</option>
          <option value="other">Other</option>
        </select>
      </label>

      <label>
        Notes
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Add any additional observations..."
        />
      </label>

      <button type="submit" className="primary" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit Verification'}
      </button>
    </form>
  )
}
