import { useState } from 'react'
import { avatar, toDataUrl } from '../utils/images'

const dogToForm = (dog) => ({
  name: dog.name,
  photo: dog.photo,
  birthday: dog.birthday,
  breed: dog.breed,
  gender: dog.gender,
  weight: dog.weight,
  favoriteSnack: dog.favoriteSnack,
  personality: dog.personality,
  funFact: dog.funFact,
})

function DogEditor({ dog, onSave, onDelete }) {
  const [form, setForm] = useState(() => dogToForm(dog))
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div className="stack">
      <label className="photo-upload-ring small">
        <img src={form.photo} alt="" className="onboarding-dog-photo" />
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            const photo = await toDataUrl(file)
            setForm((p) => ({ ...p, photo }))
            e.target.value = ''
          }}
        />
      </label>
      <input
        value={form.name}
        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
        placeholder="Name"
      />
      <div className="form-grid">
        <input
          type="date"
          value={form.birthday}
          onChange={(e) => setForm((p) => ({ ...p, birthday: e.target.value }))}
        />
        <input
          value={form.breed}
          onChange={(e) => setForm((p) => ({ ...p, breed: e.target.value }))}
          placeholder="Breed"
        />
        <input
          value={form.gender}
          onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
          placeholder="Gender"
        />
        <input
          value={form.weight}
          onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))}
          placeholder="Weight"
        />
      </div>
      <button type="button" onClick={() => onSave(form)}>Save {form.name}</button>
      {!confirmDelete ? (
        <button type="button" className="ghost danger-text" onClick={() => setConfirmDelete(true)}>
          Delete dog
        </button>
      ) : (
        <button type="button" className="ghost danger-text" onClick={onDelete}>
          Confirm delete {dog.name}
        </button>
      )}
    </div>
  )
}

export default function ProfilePage({
  editableProfile,
  setEditableProfile,
  onSaveProfile,
  dogs,
  selectedDog,
  onSaveDog,
  onDeleteDog,
  onAddDog,
  settings,
  onSettingsChange,
  onExport,
  onImport,
  backupMessage,
  backupInputRef,
}) {
  const [showAddDog, setShowAddDog] = useState(false)
  const [newDog, setNewDog] = useState({ name: '', breed: '', photo: '' })
  const notifications = settings.notificationsDetail ?? {
    feeding: true,
    medication: true,
    walks: true,
    vaccines: true,
  }

  const submitNewDog = () => {
    if (!newDog.name.trim()) return
    onAddDog(newDog)
    setNewDog({ name: '', breed: '', photo: '' })
    setShowAddDog(false)
  }

  const updateNotifications = (patch) => {
    onSettingsChange({
      notificationsDetail: { ...notifications, ...patch },
    })
  }

  return (
    <>
      <section className="card profile-hero">
        <img
          src={editableProfile.userPhoto || avatar('🧑', '#f5dcff', '#ffd5e3')}
          alt=""
          className="profile-hero-photo"
        />
        <h2>Profile</h2>
      </section>

      <section className="card profile-section" id="my-profile">
        <h3>My Profile</h3>
        <div className="stack">
          <input
            value={editableProfile.userName}
            onChange={(e) => setEditableProfile((p) => ({ ...p, userName: e.target.value }))}
            placeholder="Your name"
          />
          <textarea
            value={editableProfile.bio}
            rows={2}
            onChange={(e) => setEditableProfile((p) => ({ ...p, bio: e.target.value }))}
            placeholder="Bio"
          />
          <label className="file-button">
            Profile photo
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const userPhoto = await toDataUrl(file)
                setEditableProfile((p) => ({ ...p, userPhoto }))
                e.target.value = ''
              }}
            />
          </label>
          <button type="button" onClick={onSaveProfile}>Save profile</button>
        </div>
      </section>

      <section className="card profile-section" id="my-dogs">
        <h3>My Dogs ({dogs.length})</h3>
        <div className="dog-row">
          {dogs.map((dog) => (
            <div key={dog.id} className={`dog-chip ${dog.id === selectedDog.id ? 'active' : ''}`}>
              <img src={dog.photo} alt={dog.name} />
              <span>{dog.name}</span>
            </div>
          ))}
        </div>
        {selectedDog && (
          <DogEditor
            key={selectedDog.id}
            dog={selectedDog}
            onSave={onSaveDog}
            onDelete={() => onDeleteDog(selectedDog.id)}
          />
        )}
        <button type="button" className="ghost" onClick={() => setShowAddDog((v) => !v)}>
          {showAddDog ? 'Cancel' : '+ Add another dog'}
        </button>
        {showAddDog && (
          <div className="stack form-space">
            <input
              value={newDog.name}
              onChange={(e) => setNewDog((p) => ({ ...p, name: e.target.value }))}
              placeholder="Dog name"
            />
            <input
              value={newDog.breed}
              onChange={(e) => setNewDog((p) => ({ ...p, breed: e.target.value }))}
              placeholder="Breed"
            />
            <label className="file-button">
              Photo
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  const photo = await toDataUrl(file)
                  setNewDog((p) => ({ ...p, photo }))
                  e.target.value = ''
                }}
              />
            </label>
            <button type="button" onClick={submitNewDog}>Add dog</button>
          </div>
        )}
      </section>

      <section className="card profile-section" id="notifications">
        <h3>Notifications</h3>
        <label className="toggle-row">
          <span>Enable reminders</span>
          <input
            type="checkbox"
            checked={settings.notifications}
            onChange={(e) => onSettingsChange({ notifications: e.target.checked })}
          />
        </label>
        <label className="toggle-row">
          <span>Feeding reminders</span>
          <input
            type="checkbox"
            checked={notifications.feeding}
            onChange={(e) => updateNotifications({ feeding: e.target.checked })}
          />
        </label>
        <label className="toggle-row">
          <span>Medication reminders</span>
          <input
            type="checkbox"
            checked={notifications.medication}
            onChange={(e) => updateNotifications({ medication: e.target.checked })}
          />
        </label>
        <label className="toggle-row">
          <span>Walk reminders</span>
          <input
            type="checkbox"
            checked={notifications.walks}
            onChange={(e) => updateNotifications({ walks: e.target.checked })}
          />
        </label>
        <label className="toggle-row">
          <span>Vaccine due alerts</span>
          <input
            type="checkbox"
            checked={notifications.vaccines}
            onChange={(e) => updateNotifications({ vaccines: e.target.checked })}
          />
        </label>
      </section>

      <section className="card profile-section" id="settings">
        <h3>Settings</h3>
        <p className="soft-text">App preferences and data.</p>
        <div className="inline-form">
          <button type="button" onClick={onExport}>Export data</button>
          <button type="button" className="ghost" onClick={() => backupInputRef.current?.click()}>
            Backup / import
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json"
            className="hidden-input"
            onChange={onImport}
          />
        </div>
        {backupMessage && <p className="soft-text backup-msg">{backupMessage}</p>}
      </section>

      <section className="card profile-section" id="themes">
        <h3>Themes</h3>
        <div className="theme-picker">
          {[
            { id: 'cozy', label: 'Cozy pastel', swatch: 'linear-gradient(135deg,#ffd9ec,#f0dcff)' },
            { id: 'bloom', label: 'Soft bloom', swatch: 'linear-gradient(135deg,#d4ffe8,#e8f4ff)' },
            { id: 'sunset', label: 'Warm sunset', swatch: 'linear-gradient(135deg,#ffe4cc,#ffd6e8)' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              className={`theme-card ${settings.theme === t.id ? 'active' : ''}`}
              onClick={() => onSettingsChange({ theme: t.id })}
            >
              <span className="theme-swatch" style={{ background: t.swatch }} />
              {t.label}
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
