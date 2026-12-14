import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  CircleHelp,
  RotateCcw,
  SlidersHorizontal,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react'
import { animals, contexts, type Animal } from './data/species.ts'
import { sources } from './data/sources.ts'
import { history, type Vote } from './engine.ts'

const panels = {
  sources: { title: 'Источники', Icon: BookOpen },
  adaptation: { title: 'Адаптация', Icon: SlidersHorizontal },
  confidence: { title: 'Уверенность', Icon: CircleHelp },
}
export type PanelName = keyof typeof panels

function Library({ animal }: { animal: Animal }) {
  const [active, setActive] = useState(animal)
  return (
    <>
      <div className="tabs">
        {(Object.keys(animals) as Animal[]).map((id) => (
          <button key={id} aria-pressed={active === id} onClick={() => setActive(id)}>
            {animals[id]}
          </button>
        ))}
      </div>
      {Object.values(sources)
        .filter((source) => source.animal === active)
        .map((source) => (
          <article key={source.url}>
            <small>{source.publisher}</small>
            <h3>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title} <ArrowUpRight size={17} />
              </a>
            </h3>
            <p>{source.summary}</p>
          </article>
        ))}
    </>
  )
}

export function signed(n: number) {
  return n > 0 ? '+' + n : String(n).replace('-', '−')
}

function Adaptation({ votes, reset }: { votes: Vote[]; reset: () => void }) {
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="adaptation">
      <p>
        Изначально вес каждой версии равен нулю. «Да» добавляет один балл, «Нет» вычитает один.
        Вес остаётся в пределах от −2 до +2 и действует только для выбранного вида и контекста.
      </p>
      <p>
        Вес влияет только на порядок версий с одинаковым числом совпадений. Он не меняет
        уверенность и не подтверждает гипотезу.
      </p>
      <p>
        Текст сигнала, контекст и оценка хранятся только в этом браузере. Одно наблюдение можно
        оценить один раз.
      </p>
      <h3>История отзывов · {votes.length}</h3>
      {!votes.length ? (
        <p className="empty-log">Отзывов пока нет. Все веса равны нулю.</p>
      ) : (
        <>
          {confirm ? (
            <div className="confirmation">
              <p>Удалить все отзывы и вернуть исходные веса?</p>
              <button onClick={() => setConfirm(false)}>Отмена</button>
              <button className="danger" onClick={reset}>
                Сбросить
              </button>
            </div>
          ) : (
            <button className="text-button" onClick={() => setConfirm(true)}>
              <RotateCcw size={16} />
              Сбросить адаптацию
            </button>
          )}
          {history(votes)
            .map(({ item, title, from, to }, index) => {
              const Icon = item.value > 0 ? ThumbsUp : ThumbsDown
              return (
                <article className="log" key={index}>
                  <small>
                    {new Date(item.time).toLocaleString('ru-RU')} · {animals[item.animal]} ·{' '}
                    {contexts[item.situation]}
                  </small>
                  <p>«{item.signal}»</p>
                  <h4>
                    <Icon size={16} aria-label={item.value > 0 ? 'Подходит' : 'Не подходит'} />{' '}
                    {title}{' '}
                    <span>
                      {signed(from)} → {signed(to)}
                    </span>
                  </h4>
                </article>
              )
            })
            .reverse()}
        </>
      )}
    </div>
  )
}

function Confidence() {
  return (
    <div className="confidence-help">
      <p>
        Уровень показывает, насколько описание совпало с правилом. Это не вероятность и не
        оценка точности исследования.
      </p>
      <p>
        Для подбора версии нужен хотя бы один основной признак. Каждый разный признак и
        подходящий контекст добавляют по одному совпадению. Повторы не учитываются.
      </p>
      <ul>
        <li>
          <b>Низкая</b> — одно совпадение или несколько версий делят первое место.
        </li>
        <li>
          <b>Средняя</b> — два совпадения у одной ведущей версии.
        </li>
        <li>
          <b>Высокая</b> — три и более совпадений у одной ведущей версии.
        </li>
      </ul>
      <p>
        При равенстве выше стоит версия с большим весом по отзывам. Если и веса равны,
        сохраняется порядок правил в справочнике. Уверенность в обоих случаях остаётся низкой.
      </p>
    </div>
  )
}

interface PanelProps {
  name: PanelName
  animal: Animal
  votes: Vote[]
  close: () => void
  reset: () => void
}

export function Panel({ name, animal, votes, close, reset }: PanelProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  const { title, Icon } = panels[name]
  return (
    <dialog
      aria-labelledby="modal-title"
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="modal">
        <div className="modal-heading">
          <h2 id="modal-title">
            <Icon />
            {title}
          </h2>
          <button className="icon-btn" onClick={close} aria-label="Закрыть">
            <X />
          </button>
        </div>
        <div className="modal-body">
          {name === 'sources' ? (
            <Library animal={animal} />
          ) : name === 'adaptation' ? (
            <Adaptation votes={votes} reset={reset} />
          ) : (
            <Confidence />
          )}
        </div>
      </div>
    </dialog>
  )
}
