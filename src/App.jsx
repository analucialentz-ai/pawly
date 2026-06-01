import { useCallback, useMemo, useRef, useState } from 'react'
import './App.css'
import AIChat from './components/AIChat'
import CarePage from './components/CarePage'
import DogSwitcher from './components/DogSwitcher'
import HealthPage from './components/HealthPage'
import HomePage from './components/HomePage'
import MemoriesPage from './components/MemoriesPage'
import Onboarding from './components/Onboarding'
import ProfilePage from './components/ProfilePage'
import SitterDashboard from './components/SitterDashboard'
import SitterLogin from './components/SitterLogin'
import SitterMode from './components/SitterMode'
import StartupScreen from './components/StartupScreen'
import WalksPage from './components/WalksPage'
import { NAV_PAGES, getToday, uid } from './constants'
import { initialPawlyData } from './data/sampleData'
import { useLocalStorage } from './hooks/useLocalStorage'
import { askPawlyAI } from './services/askPawlyAI'
import { createDog, migrateDog } from './utils/dog'
import { avatar } from './utils/images'
import {
  clearSitterSession,
  getSitterSession,
  parseSitterFromUrl,
  setSitterSession,
} from './utils/sitterAccess'
import { completeWalkForDog } from './utils/walks'

const isValidPawlyData = (value) =>
  value &&
  typeof value === 'object' &&
  Array.isArray(value.dogs) &&
  typeof value.selectedDogId === 'string'

const getInitialEntry = () => {
  const urlSession = typeof window !== 'undefined' ? parseSitterFromUrl() : null
  if (urlSession) {
    setSitterSession(urlSession)
    sessionStorage.setItem('pawly-entry-ready', '1')
    sessionStorage.setItem('pawly-role', 'sitter')
    return { entryReady: true, role: 'sitter', sitterSession: urlSession }
  }
  return {
    entryReady: sessionStorage.getItem('pawly-entry-ready') === '1',
    role: sessionStorage.getItem('pawly-role') || '',
    sitterSession: getSitterSession(),
  }
}

function App() {
  const [rawPawlyData, setPawlyData] = useLocalStorage('pawly-data-v2', initialPawlyData)
  const [userProfile, setUserProfile] = useLocalStorage('pawly-user-v2', null)
  const [initialEntry] = useState(getInitialEntry)
  const [entryReady, setEntryReady] = useState(initialEntry.entryReady)
  const [userRole, setUserRole] = useState(initialEntry.role)
  const [sitterSession, setSitterSessionState] = useState(initialEntry.sitterSession)
  const [activePage, setActivePage] = useState('home')
  const [pageAnimationKey, setPageAnimationKey] = useState(0)
  const [toastMessage, setToastMessage] = useState('')
  const [isAskingAI, setIsAskingAI] = useState(false)
  const [sitterPreview, setSitterPreview] = useState(false)
  const [backupMessage, setBackupMessage] = useState('')
  const backupInputRef = useRef(null)

  const [editableProfile, setEditableProfile] = useState({
    userName: userProfile?.userName ?? 'Pawly Friend',
    bio: userProfile?.bio ?? '',
    userPhoto: userProfile?.userPhoto ?? '',
  })

  const pawlyData = useMemo(
    () => ({
      ...rawPawlyData,
      dogs: rawPawlyData.dogs.map(migrateDog),
      settings: rawPawlyData.settings ?? {
        notifications: true,
        theme: 'cozy',
        notificationsDetail: {
          feeding: true,
          medication: true,
          walks: true,
          vaccines: true,
        },
      },
      education: {
        chat:
          rawPawlyData.education?.chat ??
          rawPawlyData.education?.questions?.map((q) => ({
            id: q.id,
            role: 'user',
            content: q.question,
            time: q.date,
          })) ??
          [],
      },
    }),
    [rawPawlyData],
  )

  const selectedDog = useMemo(
    () =>
      pawlyData.dogs.find((dog) => dog.id === pawlyData.selectedDogId) ??
      pawlyData.dogs[0] ??
      null,
    [pawlyData],
  )

  const setToast = (message) => {
    setToastMessage(message)
    window.setTimeout(() => setToastMessage(''), 2400)
  }

  const updateSelectedDog = (updater) => {
    setPawlyData((prev) => ({
      ...prev,
      dogs: prev.dogs.map((dog) =>
        dog.id === prev.selectedDogId ? migrateDog(updater(migrateDog(dog))) : migrateDog(dog),
      ),
    }))
  }

  const handlePageChange = (pageId) => {
    setActivePage(pageId)
    setPageAnimationKey((prev) => prev + 1)
    setSitterPreview(false)
  }

  const enterApp = (role) => {
    sessionStorage.setItem('pawly-entry-ready', '1')
    sessionStorage.setItem('pawly-role', role)
    setEntryReady(true)
    setUserRole(role)
  }

  const handleOwnerStart = () => enterApp('owner')

  const handleSitterStart = () => enterApp('sitter')

  const handleSitterLogin = useCallback((session) => {
    setSitterSession(session)
    setSitterSessionState(session)
  }, [])

  const handleSitterExit = () => {
    clearSitterSession()
    setSitterSessionState(null)
    sessionStorage.removeItem('pawly-entry-ready')
    sessionStorage.removeItem('pawly-role')
    setEntryReady(false)
    setUserRole('')
    window.history.replaceState({}, '', window.location.pathname)
  }

  const handleBackFromSitterLogin = () => {
    sessionStorage.removeItem('pawly-entry-ready')
    sessionStorage.removeItem('pawly-role')
    setEntryReady(false)
    setUserRole('')
  }

  const handleOnboardingComplete = (dogFields) => {
    const dog = createDog(dogFields)
    setPawlyData({
      selectedDogId: dog.id,
      dogs: [dog],
      education: { chat: [] },
      settings: {
        notifications: true,
        theme: 'cozy',
        notificationsDetail: {
          feeding: true,
          medication: true,
          walks: true,
          vaccines: true,
        },
      },
    })
    setUserProfile({
      userName: 'Pawly Friend',
      bio: '',
      userPhoto: avatar('🧑', '#f5dcff', '#ffd5e3'),
    })
    setEditableProfile({
      userName: 'Pawly Friend',
      bio: '',
      userPhoto: avatar('🧑', '#f5dcff', '#ffd5e3'),
    })
    setToast(`Welcome to Pawly, ${dog.name}! 🐾`)
  }

  const completeWalk = () => {
    updateSelectedDog((dog) => completeWalkForDog(dog))
    setToast('Walk logged 🐾')
  }

  const sendAIMessage = async (text) => {
    const userMsg = {
      id: uid(),
      role: 'user',
      content: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setPawlyData((prev) => ({
      ...prev,
      education: { chat: [...(prev.education?.chat ?? []), userMsg] },
    }))
    setIsAskingAI(true)
    const answer = await askPawlyAI(text, {
      name: selectedDog?.name,
      breed: selectedDog?.breed,
      age: selectedDog?.birthday,
      weight: selectedDog?.weight,
      allergies: selectedDog?.health?.allergies,
      medicalNotes: selectedDog?.health?.medicalNotes,
    })
    const assistantMsg = {
      id: uid(),
      role: 'assistant',
      content: answer,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setPawlyData((prev) => ({
      ...prev,
      education: { chat: [...(prev.education?.chat ?? []), assistantMsg] },
    }))
    setIsAskingAI(false)
  }

  const saveDogProfile = (form) => {
    if (!form?.name?.trim()) return
    updateSelectedDog((dog) => ({ ...dog, ...form, name: form.name.trim() }))
    setToast(`${form.name}'s profile updated`)
  }

  const addNewDog = (fields) => {
    const dog = createDog(fields)
    setPawlyData((prev) => ({
      ...prev,
      dogs: [...prev.dogs.map(migrateDog), dog],
      selectedDogId: dog.id,
    }))
    setToast(`${dog.name} joined Pawly ✨`)
  }

  const deleteDog = (dogId) => {
    setPawlyData((prev) => {
      const dogs = prev.dogs.filter((d) => d.id !== dogId)
      if (!dogs.length) {
        setUserProfile(null)
        sessionStorage.removeItem('pawly-entry-ready')
        setEntryReady(false)
        return initialPawlyData
      }
      return { ...prev, dogs, selectedDogId: dogs[0].id }
    })
    setToast('Dog removed')
  }

  const saveProfileSettings = () => {
    const next = {
      userName: editableProfile.userName.trim() || 'Pawly Friend',
      bio: editableProfile.bio.trim(),
      userPhoto: editableProfile.userPhoto || avatar('🧑', '#f5dcff', '#ffd5e3'),
    }
    setUserProfile(next)
    setEditableProfile(next)
    setToast('Profile saved')
  }

  const exportBackup = () => {
    const backup = { pawlyData, userProfile, exportedAt: new Date().toISOString(), version: 5 }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `pawly-backup-${getToday()}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setBackupMessage('Backup exported.')
  }

  const importBackup = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      const nextPawlyData = parsed.pawlyData ?? parsed
      if (!isValidPawlyData(nextPawlyData) || !nextPawlyData.dogs.length) {
        setBackupMessage('Invalid backup file.')
        return
      }
      setPawlyData({
        dogs: nextPawlyData.dogs,
        selectedDogId: nextPawlyData.selectedDogId,
        education: nextPawlyData.education ?? { chat: [] },
        settings: nextPawlyData.settings ?? pawlyData.settings,
      })
      if (parsed.userProfile) {
        setUserProfile(parsed.userProfile)
        setEditableProfile(parsed.userProfile)
      }
      setBackupMessage('Backup restored.')
      setToast('Import complete')
    } catch {
      setBackupMessage('Import failed.')
    }
    event.target.value = ''
  }

  if (!entryReady) {
    return <StartupScreen onOwner={handleOwnerStart} onSitter={handleSitterStart} />
  }

  if (userRole === 'sitter') {
    if (sitterSession) {
      return (
        <SitterDashboard session={sitterSession} onExit={handleSitterExit} />
      )
    }
    return (
      <SitterLogin onSuccess={handleSitterLogin} onBack={handleBackFromSitterLogin} />
    )
  }

  if (!pawlyData.dogs.length) {
    return <Onboarding onComplete={handleOnboardingComplete} />
  }

  if (!selectedDog) return null

  const themeClass = `theme-${pawlyData.settings.theme}`

  return (
    <div className={`app-shell ${themeClass}`}>
      <header className="app-top">
        <DogSwitcher
          dogs={pawlyData.dogs}
          selectedDog={selectedDog}
          onSelect={(id) => setPawlyData((prev) => ({ ...prev, selectedDogId: id }))}
          onAddDog={() => handlePageChange('profile')}
        />
        <button
          type="button"
          className="profile-avatar-btn"
          onClick={() => handlePageChange('profile')}
          aria-label="Profile"
        >
          <img
            src={userProfile?.userPhoto || avatar('🧑', '#f5dcff', '#ffd5e3')}
            alt=""
            className="user-avatar"
          />
        </button>
      </header>

      <main className="page-content page-panel" key={`${activePage}-${pageAnimationKey}`}>
        {activePage === 'home' && (
          <HomePage
            dog={selectedDog}
            onNavigate={handlePageChange}
            onCompleteWalk={completeWalk}
          />
        )}
        {activePage === 'care' && (
          <CarePage dog={selectedDog} onUpdate={updateSelectedDog} setToast={setToast} />
        )}
        {activePage === 'walks' && (
          <WalksPage dog={selectedDog} onCompleteWalk={completeWalk} />
        )}
        {activePage === 'memories' && (
          <MemoriesPage dog={selectedDog} onUpdate={updateSelectedDog} setToast={setToast} />
        )}
        {activePage === 'health' && (
          <HealthPage dog={selectedDog} onUpdate={updateSelectedDog} setToast={setToast} />
        )}
        {activePage === 'sitter' && (
          <SitterMode
            key={selectedDog.id}
            dog={selectedDog}
            onUpdate={updateSelectedDog}
            setToast={setToast}
            previewMode={sitterPreview}
            onTogglePreview={() => setSitterPreview((v) => !v)}
          />
        )}
        {activePage === 'ai' && (
          <AIChat
            dog={selectedDog}
            messages={pawlyData.education.chat}
            onSend={sendAIMessage}
            isLoading={isAskingAI}
          />
        )}
        {activePage === 'profile' && (
          <ProfilePage
            editableProfile={editableProfile}
            setEditableProfile={setEditableProfile}
            onSaveProfile={saveProfileSettings}
            dogs={pawlyData.dogs}
            selectedDog={selectedDog}
            onSaveDog={saveDogProfile}
            onDeleteDog={deleteDog}
            onAddDog={addNewDog}
            settings={pawlyData.settings}
            onSettingsChange={(patch) =>
              setPawlyData((prev) => ({
                ...prev,
                settings: { ...prev.settings, ...patch },
              }))
            }
            onExport={exportBackup}
            onImport={importBackup}
            backupMessage={backupMessage}
            backupInputRef={backupInputRef}
          />
        )}
      </main>

      <nav className="bottom-nav bottom-nav-scroll">
        {NAV_PAGES.map((page) => (
          <button
            type="button"
            key={page.id}
            className={activePage === page.id ? 'active' : ''}
            onClick={() => handlePageChange(page.id)}
          >
            <span>{page.icon}</span>
            {page.label}
          </button>
        ))}
      </nav>

      {toastMessage ? <div className="toast">{toastMessage}</div> : null}
    </div>
  )
}

export default App
