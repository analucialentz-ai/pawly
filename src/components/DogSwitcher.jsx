import { useEffect, useRef, useState } from 'react'

export default function DogSwitcher({ dogs, selectedDog, onSelect, onAddDog }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])

  if (!selectedDog) return null

  return (
    <div className="dog-switcher-wrap" ref={ref}>
      <button
        type="button"
        className="dog-switcher-trigger"
        onClick={(e) => {
          e.stopPropagation()
          setOpen((v) => !v)
        }}
        aria-expanded={open}
      >
        <img src={selectedDog.photo} alt="" className="switcher-thumb" />
        <span>🐶 {selectedDog.name}</span>
        <span className="chevron">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="dog-switcher-menu animate-in">
          {dogs.map((dog) => (
            <button
              key={dog.id}
              type="button"
              className={`switcher-option ${dog.id === selectedDog.id ? 'active' : ''}`}
              onClick={() => {
                onSelect(dog.id)
                setOpen(false)
              }}
            >
              <img src={dog.photo} alt="" />
              <span>{dog.name}</span>
              {dog.id === selectedDog.id && <span className="check">✓</span>}
            </button>
          ))}
          <button
            type="button"
            className="switcher-option add"
            onClick={() => {
              onAddDog()
              setOpen(false)
            }}
          >
            <span className="add-icon">＋</span>
            <span>Add a dog</span>
          </button>
        </div>
      )}
    </div>
  )
}
