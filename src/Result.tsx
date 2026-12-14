import {
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  MessageCircleMore,
  SearchX,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { contextFor } from './parse.ts'
import conversation from './conversation.svg'
import {
  interpret,
  history,
  sameCase,
  type Candidate,
  type Observation,
  type Vote,
} from './engine.ts'
import { animals, contexts } from './data/species.ts'
import { sources } from './data/sources.ts'
import { signed, type PanelName } from './Panel.tsx'

interface ResultProps {
  observation: Observation | null
  votes: Vote[]
  vote: (id: string, value: Vote['value']) => void
  open: (panel: PanelName) => void
  focusInput: () => void
}

function Sources({ candidate }: { candidate: Candidate }) {
  return (
    <div className="links">
      <span>Источники</span>
      {candidate.rule.refs.map((ref) => {
        const source = sources[ref]
        return (
          <a
            key={ref}
            title={source.title + ' — ' + source.summary}
            href={source.url}
            target="_blank"
            rel="noreferrer"
          >
            {source.publisher}
            <ArrowUpRight size={14} />
          </a>
        )
      })}
    </div>
  )
}

function Evidence({
  candidate,
  observation,
}: {
  candidate: Candidate
  observation: Observation
}) {
  const context = contextFor(observation.signal, observation.situation)
  return (
    <div className="evidence">
      <p>
        <b>Вид</b> · {animals[observation.animal]}
      </p>
      <p>
        <b>Сигнал</b> · «{observation.signal}»
      </p>
      {candidate.matches.map(({ key, label, fragment }) => (
        <p key={key}>
          <b>{label}</b> · «{fragment}»{' '}
          {candidate.rule.anchors.includes(key) ? '' : '(дополнительный признак)'}
        </p>
      ))}
      <p>
        <b>Контекст</b> ·{' '}
        {context.situation === 'none'
          ? 'не указан'
          : contexts[context.situation] +
            (context.fragment ? ' из текста «' + context.fragment + '»' : '') +
            (candidate.contextMatch
              ? ' (+1)'
              : candidate.advice && context.situation === 'touch'
                ? ' (учтён в совете)'
                : ' (не добавил баллов)')}
      </p>
      <p>
        <b>Правило</b> · {candidate.rule.id} · {matchCount(candidate.evidence)}
      </p>
      <p>
        <b>Вес по отзывам</b> · {signed(candidate.weight)} из диапазона от −2 до +2. Учитывается
        только при равенстве совпадений.
      </p>
    </div>
  )
}

function matchCount(count: number) {
  return count + ' совпадени' + (count === 1 ? 'е' : count < 5 ? 'я' : 'й')
}

export function Result({ observation, votes, vote, open, focusInput }: ResultProps) {
  const heading = (
    <h2>
      <MessageCircleMore />
      Результат
    </h2>
  )
  if (!observation)
    return (
      <>
        {heading}
        <div className="empty">
          <img src={conversation} width="218" height="148" alt="" />
          <h3>Здесь появится перевод</h3>
          <p>Опишите поведение питомца или выберите пример и нажмите «Перевести сигнал».</p>
        </div>
      </>
    )
  const { candidates, confidence, tied, context, found } = interpret(observation, votes)
  const [first, ...others] = candidates
  if (!first)
    return (
      <>
        {heading}
        <div className="empty insufficient">
          <SearchX size={56} strokeWidth={1.6} />
          <h3>Недостаточно данных</h3>
          <p>
            В описании нет знакомого сигнала для выбранного животного. Уточните звук, позу или
            движение. Одного контекста недостаточно.
          </p>
          <button className="text-button" onClick={focusInput}>
            Уточнить сигнал
          </button>
        </div>
      </>
    )

  const voteIndex = votes.findIndex((v) => sameCase(v, observation))
  const feedback = voteIndex === -1 ? null : history(votes)[voteIndex]
  const alternative = (candidate: Candidate) => (
    <details key={candidate.rule.id}>
      <summary>
        {candidate.rule.title}
        <ChevronDown size={17} />
      </summary>
      <p>{candidate.rule.text}</p>
      <Sources candidate={candidate} />
      <Evidence candidate={candidate} observation={observation} />
    </details>
  )
  const level = ['', 'Низкая', 'Средняя', 'Высокая'][confidence]
  return (
    <div className="answer">
      <div className="result-heading">
        {heading}
        <button
          className={'confidence level-' + confidence}
          onClick={() => open('confidence')}
          aria-label={level + ' уверенность. Как она определяется?'}
        >
          <span className="level-bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {level} уверенность <CircleHelp size={15} />
        </button>
      </div>
      <div className="main-version">
        <h3>{first.rule.title}</h3>
        <p>{first.rule.text}</p>
        <div className="detected" aria-label="Распознанные сигналы">
          Распознано
          {found.map(({ key, fragment, label }) => (
            <span key={key} title={label}>
              {fragment}
            </span>
          ))}
        </div>
        {context.fragment && (
          <p className="auto-context">Контекст из текста · {contexts[context.situation]}</p>
        )}
        {first.advice && <p className="advice">{first.advice}</p>}
        {tied && (
          <p className="tie">
            {first.weight !== others[0]?.weight
              ? 'У ведущих версий поровну совпадений. Их порядок определили ваши отзывы.'
              : 'У нескольких версий поровну совпадений. Первая показана по порядку в справочнике.'}
          </p>
        )}
        <Sources candidate={first} />
        <details>
          <summary>
            Почему такой результат?
            <ChevronDown size={16} />
          </summary>
          <Evidence candidate={first} observation={observation} />
          <button className="text-button" onClick={() => open('confidence')}>
            Как оценивается уверенность?
          </button>
        </details>
      </div>
      <div className="alternatives">
        <h4>Другие объяснения</h4>
        {!others.length && <p>Для остальных версий данных недостаточно.</p>}
        {others.slice(0, 2).map(alternative)}
        {others.length > 2 && (
          <details className="more">
            <summary>
              Ещё версии ({others.length - 2})<ChevronDown size={17} />
            </summary>
            {others.slice(2).map(alternative)}
          </details>
        )}
      </div>
      {feedback ? (
        <button className="receipt" onClick={() => open('adaptation')}>
          <span>
            Ваш отзыв · «{feedback.title}»<br />
            Вес {signed(feedback.from)} → {signed(feedback.to)}
            {feedback.from === feedback.to ? ' (предел)' : ''}. Уверенность не изменилась.
          </span>
          <ArrowUpRight size={18} />
        </button>
      ) : (
        <div className="feedback">
          <span>Трактовка подходит?</span>
          <button onClick={() => vote(first.rule.id, 1)}>
            <ThumbsUp size={17} />
            Да
          </button>
          <button onClick={() => vote(first.rule.id, -1)}>
            <ThumbsDown size={17} />
            Нет
          </button>
        </div>
      )}
    </div>
  )
}
