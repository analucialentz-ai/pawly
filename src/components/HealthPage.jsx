import { useState } from 'react'
import { uid, getToday } from '../constants'
import { getWeightChartPoints } from '../utils/health'

export default function HealthPage({ dog, onUpdate, setToast }) {
  const health = dog.health
  const [weightInput, setWeightInput] = useState('')
  const [vacForm, setVacForm] = useState({ name: '', date: '', nextDue: '' })
  const [vetForm, setVetForm] = useState({ date: getToday(), reason: '', notes: '' })
  const chart = getWeightChartPoints(health.weightHistory)

  const logWeight = () => {
    if (!weightInput.trim()) return
    const entry = { id: uid(), date: getToday(), value: weightInput.trim() }
    onUpdate((d) => ({
      ...d,
      weight: weightInput.trim(),
      health: {
        ...d.health,
        weightHistory: [...d.health.weightHistory, entry],
      },
    }))
    setWeightInput('')
    setToast('Weight logged')
  }

  const addVaccination = () => {
    if (!vacForm.name.trim()) return
    onUpdate((d) => ({
      ...d,
      health: {
        ...d.health,
        vaccinations: [
          { id: uid(), ...vacForm, reminder: !!vacForm.nextDue },
          ...d.health.vaccinations,
        ],
      },
    }))
    setVacForm({ name: '', date: '', nextDue: '' })
    setToast('Vaccination added')
  }

  const addVetVisit = () => {
    if (!vetForm.reason.trim()) return
    onUpdate((d) => ({
      ...d,
      health: {
        ...d.health,
        vetVisits: [{ id: uid(), ...vetForm }, ...d.health.vetVisits],
      },
    }))
    setVetForm({ date: getToday(), reason: '', notes: '' })
    setToast('Vet visit logged')
  }

  const points = chart.points
  const pathD =
    points.length > 1
      ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
      : ''

  return (
    <>
      <section className="card">
        <h2>{dog.name}&apos;s health</h2>
        <p className="soft-text">Weight trends, vaccinations, vet visits, and medical notes.</p>
      </section>

      <section className="card">
        <h3>Weight history</h3>
        {points.length > 0 ? (
          <div className="weight-chart-wrap">
            <svg viewBox="0 0 100 100" className="weight-chart" preserveAspectRatio="none">
              <polyline className="chart-grid" points="0,90 100,90" />
              {pathD && <path d={pathD} className="chart-line" fill="none" />}
              {points.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="2.5" className="chart-dot" />
              ))}
            </svg>
            <div className="chart-labels">
              {points.map((p, i) => (
                <span key={i}>{p.label}: {p.value}</span>
              ))}
            </div>
          </div>
        ) : (
          <p className="soft-text">Log weight entries to see your trend graph.</p>
        )}
        <div className="inline-form">
          <input
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            placeholder="e.g. 7.2 kg"
          />
          <button type="button" onClick={logWeight}>Log</button>
        </div>
      </section>

      <section className="card">
        <h3>Vaccinations</h3>
        <div className="stack form-space">
          <input
            value={vacForm.name}
            onChange={(e) => setVacForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Vaccine name"
          />
          <input
            type="date"
            value={vacForm.date}
            onChange={(e) => setVacForm((p) => ({ ...p, date: e.target.value }))}
          />
          <input
            type="date"
            value={vacForm.nextDue}
            onChange={(e) => setVacForm((p) => ({ ...p, nextDue: e.target.value }))}
            placeholder="Next due (reminder)"
          />
          <button type="button" onClick={addVaccination}>Add vaccination</button>
        </div>
        <ul className="health-list">
          {health.vaccinations.map((v) => (
            <li key={v.id}>
              <strong>{v.name}</strong>
              <span>{v.date}</span>
              {v.nextDue && <span className="pill due">Due {v.nextDue}</span>}
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3>Vet visits</h3>
        <div className="stack form-space">
          <input
            type="date"
            value={vetForm.date}
            onChange={(e) => setVetForm((p) => ({ ...p, date: e.target.value }))}
          />
          <input
            value={vetForm.reason}
            onChange={(e) => setVetForm((p) => ({ ...p, reason: e.target.value }))}
            placeholder="Reason for visit"
          />
          <textarea
            value={vetForm.notes}
            rows={2}
            onChange={(e) => setVetForm((p) => ({ ...p, notes: e.target.value }))}
            placeholder="Notes"
          />
          <button type="button" onClick={addVetVisit}>Log visit</button>
        </div>
        <ul className="health-list">
          {health.vetVisits.map((v) => (
            <li key={v.id}>
              <strong>{v.reason}</strong>
              <span>{v.date}</span>
              {v.notes && <p className="soft-text">{v.notes}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3>Medications & allergies</h3>
        <textarea
          rows={2}
          value={health.allergies}
          onChange={(e) =>
            onUpdate((d) => ({
              ...d,
              health: { ...d.health, allergies: e.target.value },
            }))
          }
          placeholder="Allergies"
        />
        <textarea
          rows={3}
          className="form-space"
          value={health.medicalNotes}
          onChange={(e) =>
            onUpdate((d) => ({
              ...d,
              health: { ...d.health, medicalNotes: e.target.value },
            }))
          }
          placeholder="Medical notes, medications, conditions..."
        />
        {health.medications?.map((m) => (
          <p key={m.id} className="soft-text">
            {m.name} — {m.dosage}
          </p>
        ))}
      </section>
    </>
  )
}
