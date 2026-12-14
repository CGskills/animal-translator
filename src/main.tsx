import { StrictMode, Suspense, lazy, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/onest'
import './styles.css'
import portraits from './pets.png'

const root = document.getElementById('root')!
const splash = document.getElementById('splash')!
const started = performance.now()

// Start decoding the portraits in parallel with the rule bundle. Never hold
// the form indefinitely on a slow connection or a failed decorative image.
const image = new Image()
image.src = portraits
const ready = image.decode().catch(() => undefined)
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const App = lazy(async () => {
  try {
    const module = await import('./App.tsx')
    const minimum = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 920
    await Promise.all([
      wait(Math.max(0, minimum - (performance.now() - started))),
      Promise.race([ready, wait(1800)]),
    ])
    return module
  } catch {
    return {
      default: () => (
        <main className="boot" role="alert">
          <h1>Не удалось загрузить переводчик</h1>
          <p>Проверьте соединение и попробуйте ещё раз.</p>
          <button className="primary" onClick={() => location.reload()}>
            Повторить
          </button>
        </main>
      ),
    }
  }
})

function Ready() {
  useEffect(() => {
    root.removeAttribute('inert')
    splash.setAttribute('aria-hidden', 'true')
    document.body.classList.add('ready')
    const timer = setTimeout(() => splash.remove(), 400)
    return () => clearTimeout(timer)
  }, [])
  return <App />
}

createRoot(root).render(
  <StrictMode>
    <Suspense fallback={null}>
      <Ready />
    </Suspense>
  </StrictMode>,
)
