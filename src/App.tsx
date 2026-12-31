import { useCallback, useEffect, useState } from 'react'
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { useOnlineStatus } from './hooks/useOnlineStatus'

const STORAGE_KEY = 'pwa-starter.scratchpad'

type SwStatus = 'checking' | 'active' | 'registered' | 'unsupported' | 'error'

function readSavedNote(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

export default function App() {
  const isOnline = useOnlineStatus()
  const { canInstall, isInstalled, promptInstall } = useInstallPrompt()

  const [swStatus, setSwStatus] = useState<SwStatus>(() =>
    'serviceWorker' in navigator ? 'checking' : 'unsupported',
  )
  const [swRegistration, setSwRegistration] =
    useState<ServiceWorkerRegistration | null>(null)
  const [updateCheckMsg, setUpdateCheckMsg] = useState<string>('')
  const [cacheCount, setCacheCount] = useState<number | null>(null)
  const [hasManifestLink] = useState<boolean>(
    () => document.querySelector('link[rel="manifest"]') !== null,
  )

  const [note, setNote] = useState<string>(readSavedNote)
  const [lastSaved, setLastSaved] = useState<string>('Synced locally')

  const refreshDiagnostics = useCallback(async () => {
    const nextCacheCount =
      'caches' in window
        ? await window.caches
            .keys()
            .then((keys) => keys.length)
            .catch(() => null)
        : null

    const existing =
      'serviceWorker' in navigator
        ? await navigator.serviceWorker.getRegistration()
        : undefined

    setCacheCount(nextCacheCount)
    if (existing?.active) {
      setSwRegistration(existing)
      setSwStatus('active')
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      const nextCacheCount =
        'caches' in window
          ? await window.caches
              .keys()
              .then((keys) => keys.length)
              .catch(() => null)
          : null

      const existing =
        'serviceWorker' in navigator
          ? await navigator.serviceWorker.getRegistration()
          : undefined

      if (cancelled) return
      setCacheCount(nextCacheCount)
      if (existing?.active) {
        setSwRegistration(existing)
        setSwStatus('active')
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [])

  const handleRegistered = useCallback(
    (registration: ServiceWorkerRegistration | undefined) => {
      if (registration) {
        setSwRegistration(registration)
        setSwStatus(registration.active ? 'active' : 'registered')
      }
      void refreshDiagnostics()
    },
    [refreshDiagnostics],
  )

  const handleRegisterError = useCallback(() => {
    setSwStatus('error')
  }, [])

  const handleNoteChange = (value: string) => {
    setNote(value)
    try {
      window.localStorage.setItem(STORAGE_KEY, value)
      setLastSaved(
        `Saved at ${new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })}`,
      )
    } catch {
      setLastSaved('Local storage unavailable')
    }
  }

  const handleCheckUpdate = async () => {
    if (!swRegistration) {
      setUpdateCheckMsg(
        import.meta.env.DEV
          ? 'Service worker is disabled in dev mode (use npm run preview:pwa).'
          : 'Service worker is still registering.',
      )
      return
    }
    if (!navigator.onLine) {
      setUpdateCheckMsg('Offline — cannot check for updates right now.')
      return
    }
    setUpdateCheckMsg('Checking for updates...')
    try {
      await swRegistration.update()
      setUpdateCheckMsg('Up to date.')
      void refreshDiagnostics()
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'unexpected error'
      setUpdateCheckMsg(`Update check failed: ${detail}`)
    }
  }

  const swStatusLabel: Record<SwStatus, string> = {
    checking: import.meta.env.DEV ? 'Disabled in dev' : 'Registering',
    registered: 'Registered',
    active: 'Active',
    unsupported: 'Unsupported',
    error: 'Error',
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <img
            src="/favicon.svg"
            alt="PWA Starter icon"
            className="brand-icon"
            width={36}
            height={36}
          />
          <div>
            <span className="brand-name">PWA Starter</span>
            <span className="brand-sub">React · TypeScript · Vite PWA</span>
          </div>
        </div>

        <div
          id="connection-status"
          className="status-pill"
          data-state={isOnline ? 'online' : 'offline'}
        >
          <span className="status-dot" aria-hidden="true" />
          {isOnline ? 'Online' : 'Offline'}
        </div>
      </header>

      <main className="hero">
        <h1>Your Progressive Web App environment is ready.</h1>
        <p className="hero-lead">
          Configured with an installable web manifest, Workbox service worker
          caching, interactive update prompts, and offline-first local state.
        </p>

        <div className="hero-actions">
          {canInstall ? (
            <button
              id="install-pwa-btn"
              type="button"
              className="btn btn-primary"
              onClick={() => void promptInstall()}
            >
              Install App
            </button>
          ) : (
            <button
              id="install-pwa-btn"
              type="button"
              className="btn btn-primary"
              disabled
            >
              {isInstalled ? 'Installed' : 'Install Ready'}
            </button>
          )}

          <button
            id="check-update-btn"
            type="button"
            className="btn btn-secondary"
            onClick={() => void handleCheckUpdate()}
          >
            Check for Update
          </button>

          {updateCheckMsg ? (
            <span className="install-hint" role="status">
              {updateCheckMsg}
            </span>
          ) : (
            !canInstall &&
            !isInstalled && (
              <span className="install-hint">
                Install button activates in supported browsers over HTTPS or
                localhost.
              </span>
            )
          )}
        </div>
      </main>

      <section className="panel" aria-labelledby="scratchpad-heading">
        <div className="panel-header">
          <h2 id="scratchpad-heading" className="panel-title">
            Offline Scratchpad
          </h2>
          <span className="panel-meta">localStorage</span>
        </div>
        <textarea
          id="offline-scratchpad"
          className="scratchpad"
          placeholder="Write a quick note — it persists locally across reloads and while offline..."
          value={note}
          onChange={(e) => handleNoteChange(e.target.value)}
        />
        <div className="scratchpad-footer">
          <span>{lastSaved}</span>
          {note.length > 0 && (
            <button
              id="clear-scratchpad-btn"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => handleNoteChange('')}
            >
              Clear
            </button>
          )}
        </div>
      </section>

      <section className="panel" aria-labelledby="readiness-heading">
        <div className="panel-header">
          <h2 id="readiness-heading" className="panel-title">
            PWA Capabilities
          </h2>
          <span className="panel-meta">Live runtime checks</span>
        </div>
        <ul className="check-list">
          <li className="check-item">
            <div>
              <div className="check-label">Service Worker</div>
              <div className="check-detail">
                Workbox precaching &amp; prompt-based update lifecycle
              </div>
            </div>
            <span
              id="sw-status-value"
              className="check-value"
              data-ok={swStatus === 'active' || swStatus === 'registered'}
            >
              {swStatusLabel[swStatus]}
            </span>
          </li>

          <li className="check-item">
            <div>
              <div className="check-label">Web App Manifest</div>
              <div className="check-detail">
                192px, 512px, maskable, and Apple touch icons linked
              </div>
            </div>
            <span
              id="manifest-status-value"
              className="check-value"
              data-ok={hasManifestLink}
            >
              {hasManifestLink ? 'Linked' : 'Not detected'}
            </span>
          </li>

          <li className="check-item">
            <div>
              <div className="check-label">Cache Storage</div>
              <div className="check-detail">
                Browser Cache API buckets managed by Workbox
              </div>
            </div>
            <span
              id="cache-status-value"
              className="check-value"
              data-ok={cacheCount !== null}
            >
              {cacheCount === null
                ? 'Unavailable'
                : `${cacheCount} ${cacheCount === 1 ? 'cache' : 'caches'}`}
            </span>
          </li>

          <li className="check-item">
            <div>
              <div className="check-label">Display Mode</div>
              <div className="check-detail">
                Detects standalone installed launch vs. browser tab
              </div>
            </div>
            <span
              id="display-mode-value"
              className="check-value"
              data-ok={isInstalled}
            >
              {isInstalled ? 'Standalone' : 'Browser'}
            </span>
          </li>
        </ul>
      </section>

      <PwaUpdatePrompt
        onRegistered={handleRegistered}
        onRegisterError={handleRegisterError}
      />
    </div>
  )
}
