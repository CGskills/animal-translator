import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AudioLines,
  BookOpen,
  Check,
  ChevronDown,
  CircleAlert,
  Info,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import { contextFor } from './parse.ts'
import { animals, contexts, examples, type Animal, type Situation } from './data/species.ts'
import { sameCase, signalLimit, type Observation, type Vote } from './engine.ts'
import { initialData, readData, writeData, type SavedData } from './storage.ts'
import { Result } from './Result.tsx'
import { Panel, type PanelName } from './Panel.tsx'

const animalList = Object.keys(animals) as Animal[]
const prompts = {
  cat: 'Например, кошка мурлычет и мнёт плед лапами',
  dog: 'Например, собака виляет хвостом и приносит игрушку',
  rabbit: 'Например, кролик топает задней лапой и прячется',
}

function Animals({ selected, select }: { selected: Animal; select: (animal: Animal) => void }) {
  return (
    <fieldset className="animals">
      <legend className="sr-only">Выберите животное</legend>
      {animalList.map((animal) => (
        <label key={animal} className={'pet ' + animal}>
          <input
            className="sr-only"
            type="radio"
            name="animal"
            value={animal}
            checked={selected === animal}
            onChange={() => select(animal)}
          />
          <span className="radio">
            {selected === animal && <Check size={16} strokeWidth={3.3} />}
          </span>
          <span className="pet-name">{animals[animal]}</span>
          <svg className="accents" viewBox="0 0 52 46" fill="none" aria-hidden="true">
            <path
              d="M38 15L35 2M23 23L10 11M16 38L2 36"
              stroke="white"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <span className="portrait" aria-hidden="true" />
        </label>
      ))}
    </fieldset>
  )
}

export default function App() {
  const [stored] = useState(readData)
  const [saved, setSaved] = useState(stored.data)
  const [storageError, setStorageError] = useState(stored.error)
  const [animal, setAnimal] = useState<Animal>(saved.last?.animal ?? 'cat')
  const [signal, setSignal] = useState(saved.last?.signal ?? '')
  const [situation, setSituation] = useState<Situation>(saved.last?.situation ?? 'none')
  const [submitted, setSubmitted] = useState<Observation | null>(saved.last)
  const [invalid, setInvalid] = useState(false)
  const [panel, setPanel] = useState<PanelName | null>(null)
  const [notice, setNotice] = useState('')
  const [submission, setSubmission] = useState(0)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const resultRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (submission && window.matchMedia('(max-width: 800px)').matches) {
      resultRef.current?.focus({ preventScroll: true })
      resultRef.current?.scrollIntoView({ block: 'start' })
    }
  }, [submission])

  function save(next: SavedData) {
    setSaved(next)
    setStorageError(!writeData(next))
  }
  function analyse(observation: Observation) {
    setSubmitted(observation)
    save({ ...saved, last: observation })
    setInvalid(false)
    setNotice('')
  }
  function select(next: Animal) {
    setAnimal(next)
    if (submitted) analyse({ ...submitted, animal: next })
  }
  function edit(value: string) {
    setSignal(value)
    setInvalid(false)
    setSubmitted(null)
    setNotice('')
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!signal.trim()) {
      setInvalid(true)
      inputRef.current?.focus()
      return
    }
    analyse({ animal, signal: signal.trim(), situation })
    setSubmission((n) => n + 1)
  }
  function vote(ruleId: string, value: Vote['value']) {
    if (!submitted || saved.votes.some((v) => sameCase(v, submitted))) return
    const feedback: Vote = {
      ...submitted,
      situation: contextFor(submitted.signal, submitted.situation).situation,
      ruleId,
      value,
      time: Date.now(),
    }
    save({ ...saved, votes: [...saved.votes, feedback] })
  }
  function reset() {
    save({ ...initialData, last: submitted })
    setPanel(null)
    setNotice('Адаптация сброшена. Все веса снова равны нулю.')
  }

  return (
    <>
      <header>
        <div className="wrap header-inner">
          <h1>
            <img src={import.meta.env.BASE_URL + 'paw.svg'} alt="" width="42" height="42" />
            Переводчик животных
          </h1>
          <nav aria-label="Справка и настройки">
            <button onClick={() => setPanel('sources')} aria-label="Источники">
              <BookOpen />
              <span>Источники</span>
            </button>
            <button
              onClick={() => setPanel('adaptation')}
              aria-label="Адаптация"
              className={saved.votes.length ? 'adapted' : ''}
            >
              <SlidersHorizontal />
              <span>Адаптация</span>
            </button>
          </nav>
        </div>
      </header>
      <main className="wrap">
        {storageError && (
          <p className="notice error" role="alert">
            <CircleAlert />
            Не удалось прочитать или сохранить данные. Изменения могут исчезнуть при
            перезагрузке.
          </p>
        )}
        {notice && (
          <p className="notice" role="status">
            <Check />
            {notice}
            <button
              className="icon-btn"
              onClick={() => setNotice('')}
              aria-label="Закрыть уведомление"
            >
              <X />
            </button>
          </p>
        )}
        <Animals selected={animal} select={select} />
        <div className="workspace">
          <form className="card entry" onSubmit={submit}>
            <h2>
              <AudioLines />
              Сигнал животного
            </h2>
            <label htmlFor="signal">Поведение или звук</label>
            <div className={'textarea-wrap' + (invalid ? ' invalid' : '')}>
              <textarea
                id="signal"
                ref={inputRef}
                value={signal}
                maxLength={signalLimit}
                aria-invalid={invalid}
                aria-describedby={invalid ? 'error' : undefined}
                onChange={(e) => edit(e.target.value)}
                placeholder={prompts[animal]}
              />
              {signal && (
                <button
                  className="clear icon-btn"
                  type="button"
                  aria-label="Очистить сигнал"
                  onClick={() => {
                    edit('')
                    inputRef.current?.focus()
                  }}
                >
                  <X size={17} />
                </button>
              )}
              <span className="counter">
                {signal.length} / {signalLimit}
              </span>
            </div>
            {invalid && (
              <p id="error" role="alert">
                Опишите сигнал или выберите пример.
              </p>
            )}
            <div className="chips" role="group" aria-label="Примеры сигналов">
              {Object.entries(examples[animal]).map(([title, value]) => (
                <button
                  type="button"
                  key={title}
                  aria-pressed={signal === value}
                  onClick={() => edit(value)}
                >
                  {title}
                </button>
              ))}
            </div>
            <label htmlFor="context">
              Контекст <span>необязательно</span>
            </label>
            <div className="select-wrap">
              <select
                id="context"
                value={situation}
                className={situation === 'none' ? 'placeholder' : ''}
                onChange={(e) => {
                  setSituation(e.target.value as Situation)
                  setSubmitted(null)
                }}
              >
                {Object.entries(contexts).map(([id, label]) => (
                  <option key={id} value={id}>
                    {id === 'none' && situation === 'none' ? 'Выберите ситуацию' : label}
                  </option>
                ))}
              </select>
              <ChevronDown size={20} />
            </div>
            <button type="submit" className="primary">
              <Sparkles size={21} />
              Перевести сигнал
            </button>
          </form>
          <section
            className="card result"
            ref={resultRef}
            tabIndex={-1}
            aria-label="Результат"
            aria-live="polite"
          >
            <Result
              key={submission + '-' + animal}
              observation={submitted}
              votes={saved.votes}
              vote={vote}
              open={setPanel}
              focusInput={() => inputRef.current?.focus()}
            />
          </section>
        </div>
        <footer>
          <Info size={17} />
          Трактовки основаны на открытых источниках и не заменяют консультацию ветеринара.
        </footer>
      </main>
      {panel && (
        <Panel
          name={panel}
          animal={animal}
          votes={saved.votes}
          close={() => setPanel(null)}
          reset={reset}
        />
      )}
    </>
  )
}
