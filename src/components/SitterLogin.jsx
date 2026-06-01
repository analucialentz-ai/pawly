import { useEffect, useRef, useState } from 'react'
import { parseSitterFromUrl, resolveSitterAccess } from '../utils/sitterAccess'

export default function SitterLogin({ onSuccess, onBack }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [scanning, setScanning] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  useEffect(() => {
    const fromUrl = parseSitterFromUrl()
    if (fromUrl) onSuccess(fromUrl)
  }, [onSuccess])

  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
    },
    [],
  )

  const tryLogin = (codeInput, token = '') => {
    const params = new URLSearchParams(window.location.search)
    const entry = resolveSitterAccess(
      codeInput,
      token || params.get('token') || '',
    )
    if (!entry) {
      setError('Invalid or expired access code.')
      return
    }
    setError('')
    onSuccess(entry)
  }

  const handleContinue = () => {
    if (!code.trim()) {
      setError('Enter an access code.')
      return
    }
    tryLogin(code.trim())
  }

  const stopScan = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setScanning(false)
  }

  const startScan = async () => {
    setError('')
    if (!('BarcodeDetector' in window)) {
      setError('Camera scan not supported — paste the link from your QR app.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      setScanning(true)
      await new Promise((r) => setTimeout(r, 100))
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
      const tick = async () => {
        if (!videoRef.current || !streamRef.current) return
        try {
          const codes = await detector.detect(videoRef.current)
          if (codes.length) {
            const raw = codes[0].rawValue
            stopScan()
            const url = new URL(raw)
            const sitter = url.searchParams.get('sitter')
            const token = url.searchParams.get('token')
            if (sitter) setCode(sitter)
            tryLogin(sitter || code, token || '')
            return
          }
        } catch {
          /* keep scanning */
        }
        if (streamRef.current) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    } catch {
      setError('Could not open camera. Enter the code manually.')
      stopScan()
    }
  }

  return (
    <div className="app-shell sitter-login-screen">
      <section className="card animate-in">
        <button type="button" className="text-link back-link" onClick={onBack}>
          ← Back
        </button>
        <h1>Sitter access</h1>
        <p className="soft-text">No account needed — enter the code from the dog owner.</p>

        <label className="field-label form-space">
          <span>Access code</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="PAWLY-NAME-1234"
            autoComplete="off"
          />
        </label>

        <button type="button" className="ghost qr-scan-btn" onClick={scanning ? stopScan : startScan}>
          {scanning ? 'Stop scanning' : '📷 Scan QR code'}
        </button>

        {scanning && (
          <div className="qr-scanner-wrap">
            <video ref={videoRef} className="qr-video" muted playsInline />
          </div>
        )}

        {error && <p className="error-text">{error}</p>}

        <button type="button" className="primary form-space" onClick={handleContinue}>
          Continue
        </button>
      </section>
    </div>
  )
}
