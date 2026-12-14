import { animals, contexts } from './data/species.ts'
import { rules } from './data/rules.ts'
import { signalLimit, type Observation, type Vote } from './engine.ts'

export const storageKey = 'animal-translator:v1'
export interface SavedData {
  last: Observation | null
  votes: Vote[]
}
export const initialData: SavedData = { last: null, votes: [] }

function validObservation(data: Observation) {
  return (
    data &&
    typeof data.animal === 'string' &&
    typeof data.situation === 'string' &&
    Object.hasOwn(animals, data.animal) &&
    Object.hasOwn(contexts, data.situation) &&
    typeof data.signal === 'string' &&
    data.signal.trim().length > 0 &&
    data.signal.length <= signalLimit
  )
}

function validVote(vote: Vote) {
  return (
    validObservation(vote) &&
    rules[vote.animal].some((rule) => rule.id === vote.ruleId) &&
    (vote.value === 1 || vote.value === -1) &&
    typeof vote.time === 'number' &&
    Number.isFinite(new Date(vote.time).getTime())
  )
}

export function readData() {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw === null) return { data: initialData, error: false }
    const data: SavedData = JSON.parse(raw)
    if (
      (data.last === null || validObservation(data.last)) &&
      Array.isArray(data.votes) &&
      data.votes.every(validVote)
    ) {
      return { data, error: false }
    }
  } catch {
    // Browsers can deny storage access. Analysis stays available in memory.
  }
  return { data: initialData, error: true }
}

export function writeData(data: SavedData) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
