import { cues, type Cue } from './data/cues.ts'
import { rules, type Rule } from './data/rules.ts'
import type { Animal, Situation } from './data/species.ts'

export const signalLimit = 400
export interface Observation {
  animal: Animal
  signal: string
  situation: Situation
}
export interface Vote extends Observation {
  time: number
  ruleId: string
  value: 1 | -1
}

export function normalize(text: string) {
  return text
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replace(/[^а-яa-z0-9]+/g, ' ')
    .trim()
}

export function sameCase(a: Observation, b: Observation) {
  return (
    a.animal === b.animal &&
    a.situation === b.situation &&
    normalize(a.signal) === normalize(b.signal)
  )
}

// Keep the original fragment to explain exactly which words triggered the rule.
function findCue(text: string, key: Cue) {
  const pattern = new RegExp(
    '(?<![а-яa-z0-9])(?:' + cues[key][1].source + ')(?![а-яa-z0-9])',
    'gu',
  )
  for (const match of text.matchAll(pattern)) {
    const before = text.slice(0, match.index)
    if (
      /(?:^|[^а-я])(?:не|нет|без|перестал[аи]?|прекратил[аи]?|не хочет|не стал[аи]?)(?: [а-я]+о)? $/.test(
        before,
      )
    )
      continue
    return { key, label: cues[key][0], fragment: match[0] }
  }
}

function applyStep(weight: number, step: Vote['value']) {
  return Math.min(2, Math.max(-2, weight + step))
}

export function adjustment(votes: Vote[], ruleId: string, situation: Situation) {
  // IDs are unique across species. Replay the bounded increments in insertion order.
  return votes.reduce(
    (weight, vote) =>
      vote.ruleId === ruleId && vote.situation === situation
        ? applyStep(weight, vote.value)
        : weight,
    0,
  )
}

// Derive the audit trail without mutating or duplicating the original votes.
export function history(votes: Vote[]) {
  const weights = new Map<string, number>()
  return votes.map((item) => {
    const { ruleId, situation, animal } = item
    const key = ruleId + ':' + situation
    const from = weights.get(key) ?? 0
    const to = applyStep(from, item.value)
    weights.set(key, to)
    const title = rules[animal].find((rule) => rule.id === ruleId)!.title
    return { item, title, from, to }
  })
}

type Match = NonNullable<ReturnType<typeof findCue>>

function matchRule(rule: Rule, observation: Observation, found: Match[], votes: Vote[]) {
  const matches = found.filter(
    (item) => rule.anchors.includes(item.key) || rule.supports.includes(item.key),
  )
  if (!matches.some((item) => rule.anchors.includes(item.key))) return
  const contextMatch = rule.situations.includes(observation.situation)
  const evidence = matches.length + Number(contextMatch)
  const weight = adjustment(votes, rule.id, observation.situation)
  return { rule, matches, contextMatch, evidence, weight }
}

export type Candidate = NonNullable<ReturnType<typeof matchRule>>
export function interpret(observation: Observation, votes: Vote[]) {
  const speciesRules = rules[observation.animal]
  const text = observation.signal.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ')
  const keys = new Set(speciesRules.flatMap((rule) => [...rule.anchors, ...rule.supports]))
  const found = Array.from(keys, (key) => findCue(text, key)).filter(
    (item) => item !== undefined,
  )
  const candidates = speciesRules
    .map((rule) => matchRule(rule, observation, found, votes))
    .filter((result) => result !== undefined)
    .sort((a, b) => b.evidence - a.evidence || b.weight - a.weight)

  // Confidence describes matching evidence only. Votes never affect this level.
  const tied = candidates.length > 1 && candidates[0].evidence === candidates[1].evidence
  const confidence = tied ? 1 : Math.min(3, candidates[0]?.evidence ?? 0)
  return { candidates, confidence, tied }
}
