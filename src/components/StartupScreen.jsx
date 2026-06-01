export default function StartupScreen({ onOwner, onSitter }) {
  return (
    <div className="app-shell startup-screen">
      <section className="startup-hero card animate-in">
        <div className="startup-logo">🐾</div>
        <h1 className="startup-title">Pawly</h1>
        <p className="startup-subtitle">Your cozy dog companion</p>
        <div className="startup-actions stack">
          <button type="button" className="primary" onClick={onOwner}>
            Continue as Owner
          </button>
          <button type="button" className="ghost startup-sitter-btn" onClick={onSitter}>
            Continue as Sitter
          </button>
        </div>
      </section>
    </div>
  )
}
