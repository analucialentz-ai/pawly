import { useState } from 'react'
import { avatar, toDataUrl } from '../utils/images'

const GENDERS = ['Male', 'Female', 'Unknown']

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    name: '',
    birthday: '',
    breed: '',
    gender: '',
    weight: '',
    photo: '',
  })

  const canContinue = step === 0 || form.name.trim()

  const handlePhoto = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const photo = await toDataUrl(file)
    setForm((prev) => ({ ...prev, photo }))
    event.target.value = ''
  }

  const finish = () => {
    if (!form.name.trim()) return
    onComplete({
      name: form.name.trim(),
      birthday: form.birthday,
      breed: form.breed.trim(),
      gender: form.gender,
      weight: form.weight.trim(),
      photo: form.photo || avatar('🐶', '#ffd8e8', '#ffdca8'),
    })
  }

  return (
    <div className="app-shell onboarding-flow">
      <div className="onboarding-progress">
        {[0, 1].map((i) => (
          <span key={i} className={`progress-dot ${step >= i ? 'active' : ''}`} />
        ))}
      </div>

      {step === 0 && (
        <section className="card onboarding-welcome animate-in">
          <div className="welcome-emoji">🐾</div>
          <h1>Welcome to Pawly</h1>
          <p className="subtitle onboarding-tagline">
            Your cozy home for every dog memory, routine, and adventure.
          </p>
          <button type="button" className="primary" onClick={() => setStep(1)}>
            Get started
          </button>
        </section>
      )}

      {step === 1 && (
        <section className="card animate-in">
          <p className="eyebrow">Step 2 of 2</p>
          <h2>Add your first dog</h2>
          <p className="soft-text">We&apos;ll build a personalized dashboard from this profile.</p>

          <div className="stack form-space">
            <label className="photo-upload-ring">
              {form.photo ? (
                <img src={form.photo} alt="Dog preview" className="onboarding-dog-photo" />
              ) : (
                <span className="photo-upload-placeholder">📷</span>
              )}
              <input type="file" accept="image/*" onChange={handlePhoto} />
              <span>Profile photo</span>
            </label>

            <input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Name *"
            />
            <input
              type="date"
              value={form.birthday}
              onChange={(e) => setForm((p) => ({ ...p, birthday: e.target.value }))}
              placeholder="Birthday"
            />
            <input
              value={form.breed}
              onChange={(e) => setForm((p) => ({ ...p, breed: e.target.value }))}
              placeholder="Breed"
            />
            <div className="segment-row">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`segment-btn ${form.gender === g ? 'active' : ''}`}
                  onClick={() => setForm((p) => ({ ...p, gender: g }))}
                >
                  {g}
                </button>
              ))}
            </div>
            <input
              value={form.weight}
              onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))}
              placeholder="Weight (e.g. 7.2 kg)"
            />

            <button type="button" className="primary" disabled={!canContinue} onClick={finish}>
              Create dashboard ✨
            </button>
            <button type="button" className="ghost" onClick={() => setStep(0)}>
              Back
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
