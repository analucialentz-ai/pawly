import { useMemo, useState } from 'react'
import { MEMORY_TAGS, uid, getToday } from '../constants'
import { toDataUrl } from '../utils/images'

const emptyForm = () => ({
  title: '',
  text: '',
  date: getToday(),
  images: [],
  video: '',
  tag: 'Cute',
})

export default function MemoriesPage({ dog, onUpdate, setToast }) {
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [filterTag, setFilterTag] = useState('All')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [expanded, setExpanded] = useState(null)

  const filtered = useMemo(() => {
    return dog.memories.filter((m) => {
      const matchTag = filterTag === 'All' || m.tag === filterTag
      const matchFav = !showFavoritesOnly || m.favorite
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        `${m.title} ${m.text} ${m.tag} ${m.mood}`.toLowerCase().includes(q)
      return matchTag && matchFav && matchSearch
    })
  }, [dog.memories, search, filterTag, showFavoritesOnly])

  const toggleFavorite = (id) => {
    onUpdate((d) => ({
      ...d,
      memories: d.memories.map((m) =>
        m.id === id ? { ...m, favorite: !m.favorite } : m,
      ),
    }))
    setToast('Favorites updated')
  }

  const addImages = async (event) => {
    const files = [...(event.target.files ?? [])]
    const urls = await Promise.all(files.map(toDataUrl))
    setForm((p) => ({ ...p, images: [...p.images, ...urls] }))
    event.target.value = ''
  }

  const addVideo = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const video = await toDataUrl(file)
    setForm((p) => ({ ...p, video }))
    event.target.value = ''
  }

  const save = () => {
    if (!form.title.trim() && !form.images.length && !form.video) return
    const entry = {
      id: uid(),
      title: form.title.trim() || 'Untitled moment',
      text: form.text.trim(),
      date: form.date,
      images: form.images,
      video: form.video,
      tag: form.tag,
      mood: form.tag,
    }
    onUpdate((d) => ({ ...d, memories: [entry, ...d.memories] }))
    setForm(emptyForm())
    setToast('Memory saved 💕')
  }

  const removeMemory = (id) => {
    onUpdate((d) => ({ ...d, memories: d.memories.filter((m) => m.id !== id) }))
    setExpanded(null)
    setToast('Memory removed')
  }

  return (
    <>
      <section className="card">
        <h2>{dog.name}&apos;s journal</h2>
        <p className="soft-text">Photos, videos, notes, and mood tags — your cozy timeline.</p>
        <input
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search memories..."
        />
        <div className="tag-row scroll-tags">
          <button
            type="button"
            className={`tag-chip ${showFavoritesOnly ? 'active' : ''}`}
            onClick={() => setShowFavoritesOnly((v) => !v)}
          >
            ♥ Favorites
          </button>
          <button
            type="button"
            className={`tag-chip ${filterTag === 'All' && !showFavoritesOnly ? 'active' : ''}`}
            onClick={() => {
              setFilterTag('All')
              setShowFavoritesOnly(false)
            }}
          >
            All
          </button>
          {MEMORY_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`tag-chip ${filterTag === tag ? 'active' : ''}`}
              onClick={() => setFilterTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>New entry</h3>
        <div className="stack form-space">
          <input
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Title"
          />
          <textarea
            value={form.text}
            rows={3}
            onChange={(e) => setForm((p) => ({ ...p, text: e.target.value }))}
            placeholder="Notes (optional)"
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
          />
          <div className="tag-row">
            {MEMORY_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`tag-chip ${form.tag === tag ? 'active' : ''}`}
                onClick={() => setForm((p) => ({ ...p, tag }))}
              >
                {tag}
              </button>
            ))}
          </div>
          <label className="file-button">
            Add photos (multiple)
            <input type="file" accept="image/*" multiple onChange={addImages} />
          </label>
          {form.images.length > 0 && (
            <div className="thumb-row">
              {form.images.map((src, i) => (
                <img key={i} src={src} alt="" />
              ))}
            </div>
          )}
          <label className="file-button">
            Add video
            <input type="file" accept="video/*" onChange={addVideo} />
          </label>
          {form.video && <video src={form.video} controls className="memory-video" />}
          <button type="button" className="primary" onClick={save}>
            Save to journal
          </button>
        </div>
      </section>

      <section className="memory-feed">
        {filtered.map((memory) => {
          const thumb = memory.images?.[0]
          const isOpen = expanded === memory.id
          return (
            <article
              key={memory.id}
              className={`card memory-journal-card ${isOpen ? 'expanded' : ''}`}
            >
              <button
                type="button"
                className="memory-card-tap"
                onClick={() => setExpanded(isOpen ? null : memory.id)}
              >
                {thumb ? (
                  <img src={thumb} alt={memory.title} className="journal-thumb" />
                ) : memory.video ? (
                  <video src={memory.video} className="journal-thumb" muted />
                ) : (
                  <div className="memory-placeholder journal-thumb">💕</div>
                )}
                <div className="journal-card-body">
                  <button
                    type="button"
                    className={`fav-btn ${memory.favorite ? 'active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite(memory.id)
                    }}
                    aria-label={memory.favorite ? 'Unfavorite' : 'Favorite'}
                  >
                    {memory.favorite ? '♥' : '♡'}
                  </button>
                  <span className={`memory-tag tag-${(memory.tag || 'other').toLowerCase()}`}>
                    {memory.tag}
                  </span>
                  <h3>{memory.title}</h3>
                  {memory.text && !isOpen && (
                    <p className="truncate-2">{memory.text}</p>
                  )}
                  <small>{memory.date}</small>
                </div>
              </button>
              {isOpen && (
                <div className="memory-expanded">
                  {memory.images?.length > 1 && (
                    <div className="thumb-row">
                      {memory.images.map((src, i) => (
                        <img key={i} src={src} alt="" />
                      ))}
                    </div>
                  )}
                  {memory.video && <video src={memory.video} controls className="memory-video" />}
                  {memory.text && <p>{memory.text}</p>}
                  <button type="button" className="ghost" onClick={() => removeMemory(memory.id)}>
                    Delete entry
                  </button>
                </div>
              )}
            </article>
          )
        })}
        {!filtered.length && (
          <article className="card empty-state">
            <h3>No memories yet 📔</h3>
            <p>Capture a funny zoomie, cozy nap, or adventure moment.</p>
          </article>
        )}
      </section>
    </>
  )
}
