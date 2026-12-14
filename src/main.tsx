import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/onest'
import './styles.css'
import { LoaderCircle } from 'lucide-react'

const App = lazy(async () => {
  try {
    return await import('./App.tsx')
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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense
      fallback={
        <div className="boot" role="status">
          <LoaderCircle className="spin" />
          Загружаем правила и источники…
        </div>
      }
    >
      <App />
    </Suspense>
  </StrictMode>,
)
