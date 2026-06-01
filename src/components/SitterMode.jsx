import { useState } from 'react'
import { uid } from '../constants'
import { getSitterChecklistProgress } from '../utils/caregiver'
import { createSitterAccess } from '../utils/sitterAccess'
import { buildQrDataUrl } from '../utils/qr'
import { toDataUrl } from '../utils/images'

const PLAN_SECTIONS = [
  { key: 'feedingTimes', label: 'Feeding schedule', placeholder: 'Breakfast: 07:00\nDinner: 19:00', rows: 3 },
  { key: 'foodAmount', label: 'Food amount', placeholder: '80g per meal', rows: 2 },
  { key: 'medicationSchedule', label: 'Medication instructions', placeholder: '1 tablet after breakfast', rows: 2 },
  { key: 'walkingSchedule', label: 'Walking schedule', placeholder: 'Morning 08:00, Evening 18:00', rows: 2 },
  { key: 'emergencyContact', label: 'Emergency contacts', placeholder: 'Name & phone', rows: 2 },
  { key: 'veterinarian', label: 'Veterinarian', placeholder: 'Clinic, phone, address', rows: 2 },
  { key: 'allergies', label: 'Allergies', placeholder: 'Food or environmental', rows: 2 },
  { key: 'allowedFoods', label: 'Allowed foods', placeholder: 'Safe treats', rows: 2 },
  { key: 'forbiddenFoods', label: 'Forbidden foods', placeholder: 'Chocolate, grapes...', rows: 2 },
  { key: 'favoriteToys', label: 'Favorite toys', placeholder: 'Squeaky ball...', rows: 2 },
  { key: 'favoriteActivities', label: 'Favorite activities', placeholder: 'Fetch, sniff walks', rows: 2 },
  { key: 'sleepingRoutine', label: 'Sleeping routine', placeholder: 'Crate at 22:00', rows: 2 },
  { key: 'groomingInstructions', label: 'Grooming', placeholder: 'Brush 3x weekly', rows: 2 },
  { key: 'specialNotes', label: 'Special notes', placeholder: 'Anything else sitters should know', rows: 3 },
]

function PlanEditor({ plan, onChange, onSave }) {
  return (
    <div className="stack">
      {PLAN_SECTIONS.map(({ key, label, placeholder, rows }) => (
        <label key={key} className="field-label">
          <span>{label}</span>
          <textarea
            rows={rows}
            value={plan[key]}
            onChange={(e) => onChange(key, e.target.value)}
            placeholder={placeholder}
          />
        </label>
      ))}
      <button type="button" onClick={onSave}>Save sitter guide 🐾</button>
    </div>
  )
}

export default function SitterMode({ dog, onUpdate, setToast, previewMode, onTogglePreview }) {
  const sitter = dog.caregiver
  const [planDraft, setPlanDraft] = useState(sitter.plan)
  const [logText, setLogText] = useState('')
  const [logImage, setLogImage] = useState('')
  const progress = getSitterChecklistProgress(sitter.checklist)

  const savePlan = () => {
    onUpdate((d) => ({
      ...d,
      caregiver: { ...d.caregiver, plan: planDraft },
    }))
    setToast('Sitter guide saved')
  }

  const enableSharing = () => {
    const access = createSitterAccess(dog)
    onUpdate((d) => ({
      ...d,
      caregiver: {
        ...d.caregiver,
        shareCode: access.shareCode,
        shareLink: access.shareLink,
        accessExpires: access.accessExpires,
      },
    }))
    setToast(`Access code ${access.shareCode} · expires ${access.accessExpires}`)
  }

  const copyLink = async () => {
    if (!sitter.shareLink) return
    try {
      await navigator.clipboard.writeText(sitter.shareLink)
      setToast('Link copied')
    } catch {
      setToast(sitter.shareLink)
    }
  }

  const toggleCheck = (taskId) => {
    onUpdate((d) => ({
      ...d,
      caregiver: {
        ...d.caregiver,
        checklist: d.caregiver.checklist.map((item) =>
          item.id === taskId ? { ...item, done: !item.done } : item,
        ),
      },
    }))
  }

  const addLog = () => {
    if (!logText.trim() && !logImage) return
    onUpdate((d) => ({
      ...d,
      caregiver: {
        ...d.caregiver,
        careLog: [
          {
            id: uid(),
            text: logText.trim(),
            image: logImage,
            timestamp: new Date().toLocaleString(),
          },
          ...d.caregiver.careLog,
        ],
      },
    }))
    setLogText('')
    setLogImage('')
    setToast('Update logged')
  }

  const qrUrl = sitter.shareLink ? buildQrDataUrl(sitter.shareLink) : ''

  if (previewMode) {
    return (
      <div className="stack">
        <section className="card caregiver-preview-banner">
          <p className="eyebrow">Sitter view</p>
          <h2>Caring for {dog.name}</h2>
          <p className="soft-text">Temporary access — checklist & guide only.</p>
          <button type="button" className="ghost" onClick={onTogglePreview}>
            Back to owner mode
          </button>
        </section>

        <section className="card">
          <h3>Today&apos;s checklist</h3>
          {sitter.checklist.map((item) => (
            <label key={item.id} className="checklist-item caregiver-check">
              <input type="checkbox" checked={item.done} onChange={() => toggleCheck(item.id)} />
              <span className={item.done ? 'done-text' : ''}>{item.text}</span>
            </label>
          ))}
        </section>

        <section className="card">
          <h3>Care guide</h3>
          <div className="care-info-read">
            {PLAN_SECTIONS.map(({ key, label }) =>
              sitter.plan[key]?.trim() ? (
                <div key={key} className="care-info-block">
                  <strong>{label}</strong>
                  <p>{sitter.plan[key]}</p>
                </div>
              ) : null,
            )}
          </div>
        </section>

        <section className="card">
          <h3>Post an update</h3>
          <textarea value={logText} rows={3} onChange={(e) => setLogText(e.target.value)} />
          <button type="button" className="primary form-space" onClick={addLog}>
            Submit update
          </button>
        </section>
      </div>
    )
  }

  return (
    <div className="stack">
      <section className="card caregiver-hero">
        <p className="eyebrow">Owner mode</p>
        <h2>{dog.name}&apos;s sitter guide</h2>
        <p className="soft-text">
          Share feeding, meds, emergency contacts, and daily checklist with sitters.
        </p>
      </section>

      <section className="card share-card">
        <h3>Share with sitter</h3>
        {sitter.shareCode ? (
          <>
            <div className="share-code-box">
              <code>{sitter.shareCode}</code>
              <p className="soft-text share-link-text">{sitter.shareLink}</p>
              {sitter.accessExpires && (
                <small>Access until {sitter.accessExpires}</small>
              )}
            </div>
            {qrUrl && (
              <div className="qr-wrap">
                <img src={qrUrl} alt="QR code for sitter link" className="qr-image" />
                <p className="soft-text">Scan for quick access</p>
              </div>
            )}
            <div className="inline-form">
              <button type="button" onClick={copyLink}>Copy link</button>
              <button type="button" className="ghost" onClick={enableSharing}>
                Refresh access
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="primary" onClick={enableSharing}>
            Create shareable link & QR
          </button>
        )}
        <button type="button" className="ghost preview-btn" onClick={onTogglePreview}>
          Preview sitter view →
        </button>
      </section>

      <section className="card">
        <div className="care-summary-top">
          <h3>Sitter checklist</h3>
          <span className="pill done">{progress.done}/{progress.total}</span>
        </div>
        <p className="soft-text">Owner sees completed tasks in real time.</p>
        {sitter.checklist.map((item) => (
          <label key={item.id} className="checklist-item caregiver-check">
            <input
              type="checkbox"
              checked={item.done}
              onChange={() => toggleCheck(item.id)}
            />
            <span className={item.done ? 'done-text' : ''}>{item.text}</span>
          </label>
        ))}
      </section>

      <section className="card">
        <h3>Dog guide</h3>
        <PlanEditor
          plan={planDraft}
          onChange={(key, value) => setPlanDraft((p) => ({ ...p, [key]: value }))}
          onSave={savePlan}
        />
      </section>

      <section className="card">
        <h3>Sitter updates</h3>
        <textarea
          value={logText}
          rows={2}
          onChange={(e) => setLogText(e.target.value)}
          placeholder="Walk done, ate dinner..."
        />
        <label className="file-button form-space">
          Photo
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              setLogImage(await toDataUrl(file))
              e.target.value = ''
            }}
          />
        </label>
        <button type="button" onClick={addLog}>Save update</button>
        <div className="care-timeline">
          {sitter.careLog.map((entry) => (
            <article key={entry.id} className="timeline-item">
              <div className="timeline-dot">🐾</div>
              <div className="timeline-body">
                {entry.text && <p>{entry.text}</p>}
                {entry.image && <img src={entry.image} alt="" />}
                <small>{entry.timestamp}</small>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
