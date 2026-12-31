import { useRegisterSW } from 'virtual:pwa-register/react'

export interface PwaUpdatePromptProps {
  onRegistered?: (registration: ServiceWorkerRegistration | undefined) => void
  onRegisterError?: (error: unknown) => void
}

const UPDATE_INTERVAL_MS = 60 * 60 * 1000

export function PwaUpdatePrompt({
  onRegistered,
  onRegisterError,
}: PwaUpdatePromptProps) {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, registration) {
      onRegistered?.(registration)
      if (!registration) return

      setInterval(async () => {
        if (registration.installing || !navigator) return
        if ('connection' in navigator && !navigator.onLine) return

        try {
          const resp = await fetch(swUrl, {
            cache: 'no-store',
            headers: {
              cache: 'no-store',
              'cache-control': 'no-cache',
            },
          })
          if (resp.status === 200) {
            await registration.update()
          }
        } catch {
          // Ignore transient network errors when checking for updates offline.
        }
      }, UPDATE_INTERVAL_MS)
    },
    onRegisterError(error) {
      onRegisterError?.(error)
    },
  })

  const close = () => {
    setOfflineReady(false)
    setNeedRefresh(false)
  }

  if (!offlineReady && !needRefresh) {
    return null
  }

  return (
    <aside
      id="pwa-update-toast"
      className="pwa-toast"
      role="status"
      aria-live="polite"
    >
      <div className="pwa-toast-copy">
        <p className="pwa-toast-title">
          {needRefresh ? 'Update available' : 'Ready for offline use'}
        </p>
        <p className="pwa-toast-body">
          {needRefresh
            ? 'A newer version of the app has been cached. Reload to apply it.'
            : 'Core assets are cached locally and available without a connection.'}
        </p>
      </div>
      <div className="pwa-toast-actions">
        {needRefresh && (
          <button
            id="pwa-reload-btn"
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => void updateServiceWorker(true)}
          >
            Reload
          </button>
        )}
        <button
          id="pwa-dismiss-btn"
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={close}
        >
          Dismiss
        </button>
      </div>
    </aside>
  )
}
