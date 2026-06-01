import { useEffect, useRef, useState } from 'react'
import { VET_DISCLAIMER } from '../constants'

export default function AIChat({ dog, messages, onSend, isLoading }) {
  const [input, setInput] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const submit = () => {
    if (!input.trim() || isLoading) return
    onSend(input.trim())
    setInput('')
  }

  const suggestions = [
    `What can my ${dog.breed || 'dog'} eat?`,
    'My dog is scratching a lot.',
    'How much exercise does a 5-year-old dog need?',
    'How do I teach sit?',
  ]

  return (
    <>
      <section className="card ai-hero">
        <h2>Pawly AI</h2>
        <p className="soft-text">
          Friendly guidance for {dog.name} — nutrition, training, grooming & more.
        </p>
        <p className="disclaimer">{VET_DISCLAIMER}</p>
      </section>

      <div className="chat-window card">
        {messages.length === 0 && (
          <div className="chat-empty">
            <p>Ask anything about caring for {dog.name}.</p>
            <div className="suggestion-row">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="suggestion-chip"
                  onClick={() => onSend(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-bubble ${msg.role}`}>
            {msg.role === 'assistant' && <span className="bubble-avatar">🐾</span>}
            <div className="bubble-content">
              <p style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</p>
              <small>{msg.time}</small>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="chat-bubble assistant loading">
            <span className="typing-dots">
              <span />
              <span />
              <span />
            </span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="chat-input-bar">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Ask Pawly anything..."
          disabled={isLoading}
        />
        <button type="button" onClick={submit} disabled={isLoading || !input.trim()}>
          {isLoading ? '…' : 'Send'}
        </button>
      </div>
    </>
  )
}
