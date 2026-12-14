import { cues, type Cue } from './data/cues.ts'
import { phrases, situationPatterns } from './data/language.ts'
import type { Situation } from './data/species.ts'

type Hit = { fragment: string; start: number }
export type Match = Hit & { key: Cue; label: string }

// Common misspellings only. Avoid arbitrary editing of short words (кушает / кусает).
const corrections: Record<string, string> = {
  гавкоет: 'гавкает',
  гавкаит: 'гавкает',
  лаит: 'лает',
  лаетт: 'лает',
  прыгаит: 'прыгает',
  прыгаетт: 'прыгает',
  прыгаеть: 'прыгает',
  хвастом: 'хвостом',
  хвостомм: 'хвостом',
  виляит: 'виляет',
  веляет: 'виляет',
  виляетт: 'виляет',
  вертет: 'вертит',
  махаеть: 'махает',
  мяукаит: 'мяукает',
  мяукоет: 'мяукает',
  мурлычит: 'мурлычет',
  мурлыкаит: 'мурлыкает',
  шыпит: 'шипит',
  тапает: 'топает',
  топаит: 'топает',
  прячится: 'прячется',
}

function negated(before: string) {
  const clause = before
    .split(/[.,!?;:\n]|(?:^| )(?:а|но|зато|однако) /)
    .at(-1)!
    .trim()
  // Keep "не только ...", "не перестаёт ..." and "не может перестать ...".
  if (clause.endsWith('не только')) return false
  return /(?:^| )(?:не|ни|нет|без|перестал[аи]?|прекратил[аи]?|не хочет|не стал[аи]?|не любит)(?: (?:[а-я]+о|очень|совсем|особо|даже|так|больше|своим|задней|вовсе|уже|никогда|почти)){0,3}$/.test(
    clause.replace(/не перестал[аи]?$/, ''),
  )
}

// Offset mapping keeps the exact original wording even after normalization.
export function reader(signal: string) {
  const original = signal.trim()
  const offsets: number[] = []
  let text = ''
  for (const token of original.matchAll(/[а-яёa-z0-9]+|[^а-яёa-z0-9]/giu)) {
    const raw = token[0]
    const word = raw.toLowerCase().replaceAll('ё', 'е')
    const part = Object.hasOwn(corrections, word) ? corrections[word] : word
    const value = /^[\s–—-]$/.test(part) ? ' ' : part
    if (value === ' ' && text.endsWith(' ')) continue
    for (let i = 0; i < value.length; i++) offsets.push(token.index!)
    text += value
  }
  offsets.push(original.length)
  function find(pattern: RegExp): Hit | undefined {
    const regex = new RegExp('(?<![а-яa-z0-9])(?:' + pattern.source + ')(?![а-яa-z0-9])', 'gu')
    for (const match of text.matchAll(regex)) {
      if (negated(text.slice(0, match.index))) continue
      const start = offsets[match.index]
      return {
        fragment: original.slice(start, offsets[match.index + match[0].length]).trim(),
        start,
      }
    }
  }
  return find
}

export function detect(signal: string, keys: Cue[]): Match[] {
  const find = reader(signal)
  const result: Match[] = []
  for (const key of keys) {
    const related = phrases[key]
    const hit = find(cues[key][1]) ?? (related && find(related))
    if (hit) result.push({ ...hit, key, label: cues[key][0] })
  }
  return result.sort((a, b) => a.start - b.start)
}

export function contextFor(signal: string, selected: Situation) {
  if (selected !== 'none') return { situation: selected, fragment: '' }
  const find = reader(signal)
  const hits = Object.entries(situationPatterns).flatMap(([situation, pattern]) => {
    const hit = find(pattern)
    return hit ? [{ situation: situation as Situation, fragment: hit.fragment }] : []
  })
  // Do not guess which of two situations matters more.
  return hits.length === 1 ? hits[0] : { situation: selected, fragment: '' }
}
