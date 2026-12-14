import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rules } from '../src/data/rules.ts'
import { examples, type Animal } from '../src/data/species.ts'
import { sources } from '../src/data/sources.ts'
import { adjustment, interpret, sameCase, type Vote, type Observation } from '../src/engine.ts'

const observation: Observation = { animal: 'cat', signal: 'Мурлычет', situation: 'none' }
const vote: Vote = { ...observation, time: 1, ruleId: 'cat-comfort', value: -1 }
const analyse = (signal: string, animal: Animal = 'cat') =>
  interpret({ ...observation, signal, animal }, [])

test('Unique rule IDs and sources for the right species', () => {
  const ids = new Set()
  for (const [species, group] of Object.entries(rules)) {
    for (const rule of group) {
      assert(!ids.has(rule.id))
      ids.add(rule.id)
      assert(rule.refs.length && rule.anchors.length)
      for (const ref of rule.refs) {
        assert.equal(sources[ref].animal, species)
        assert.equal(new URL(sources[ref].url).protocol, 'https:')
      }
      for (const anchor of rule.anchors) {
        assert(group.filter((other) => other.anchors.includes(anchor)).length >= 2, anchor)
      }
    }
  }
})

test('All examples have evidence, an alternative, and two or more matches at the top', () => {
  for (const [animal, group] of Object.entries(examples)) {
    for (const signal of Object.values(group)) {
      const { candidates } = analyse(signal, animal as Animal)
      assert(candidates.length >= 2, signal)
      assert(candidates[0].evidence >= 2, signal)
    }
  }
})

test('No result on weak evidence, negatives or signal of a different animal', () => {
  for (const signal of [
    '',
    'привет!',
    'что-то странное',
    'Не мурлычет',
    'не шипит и не мяукает',
    'вылазит',
    'нет шипения',
    'перестала громко мяукать',
    'не виляет хвостом',
    'Мурлычет123',
    'тело расслаблено',
  ]) {
    assert.equal(
      interpret({ ...observation, signal, situation: 'touch' }, [vote]).candidates.length,
      0,
      signal,
    )
  }
  assert.equal(analyse('Мурлычет', 'dog').confidence, 0)
  assert.equal(analyse('Мяукает', 'rabbit').confidence, 0)
  assert.equal(analyse('Лает', 'cat').confidence, 0)
  assert.equal(analyse('Топает задней лапой', 'dog').confidence, 0)
})

test('Species, context, supporting cues and tie detection', () => {
  assert.equal(analyse('Машет хвостом').candidates[0].rule.id, 'cat-irritation')
  assert.equal(analyse('Машет хвостом', 'dog').candidates[0].rule.id, 'dog-friendly')
  assert.equal(analyse('МУРЛЫЧЕТ, мурлычет!').confidence, 1)
  assert.equal(analyse('Мурлычет и мнёт плед').confidence, 2)
  assert.equal(
    interpret({ ...observation, signal: 'Мурлычет и мнёт плед', situation: 'touch' }, [])
      .confidence,
    3,
  )
  assert.equal(
    interpret({ ...observation, situation: 'vet' }, []).candidates[0].rule.id,
    'cat-anxiety',
  )
  assert.equal(analyse('Не шипит, а тихо мяукает у миски').candidates[0].rule.id, 'cat-food')
  assert.equal(
    analyse('Виляет хвостом, но тело напряжено', 'dog').candidates[0].rule.id,
    'dog-alert',
  )
  assert.equal(analyse('Громко скрипит зубами', 'rabbit').candidates[0].rule.id, 'rabbit-pain')
})

test('A vote breaks ties only within its context, without increasing confidence', () => {
  assert(sameCase(vote, { ...observation, signal: ' мурлычет !!!' }))
  assert(!sameCase(vote, { ...observation, situation: 'vet' }))
  const ranked = interpret(observation, [vote])
  assert.equal(ranked.candidates[0].rule.id, 'cat-anxiety')
  assert.equal(ranked.confidence, 1)
  assert(ranked.tied)
  assert.equal(adjustment([vote], vote.ruleId, 'vet'), 0)
  assert.equal(adjustment([vote], 'dog-worry', 'none'), 0)
  const votes = [vote, vote, vote]
  assert.equal(adjustment(votes, vote.ruleId, 'none'), -2)
  assert.equal(adjustment([...votes, { ...vote, value: 1 }], vote.ruleId, 'none'), -1)
  assert.equal(
    adjustment(
      votes.map((v) => ({ ...v, value: 1 })),
      vote.ruleId,
      'none',
    ),
    2,
  )
  assert.equal(
    interpret({ ...observation, signal: 'Мурлычет и мнёт плед' }, votes).candidates[0].rule.id,
    'cat-comfort',
  )
  assert.equal(interpret(observation, []).candidates[0].rule.id, 'cat-comfort')
})

test('Frequent descriptions and alternative spellings', () => {
  for (const [input, animal, expected] of [
    ['Трётся о мои ноги и мурлычет', 'cat', 'cat-rubbing'],
    ['Мурчит и перебирает лапками', 'cat', 'cat-comfort'],
    ['Собака скулит и дрожит', 'dog', 'dog-worry'],
    ['Кролик стучит задними лапами по полу', 'rabbit', 'rabbit-alarm'],
    ['Дёргает хвостом и шипит', 'cat', 'cat-irritation'],
  ] as const) {
    const answer = analyse(input, animal)
    assert(
      answer.candidates.some((item) => item.rule.id === expected),
      input,
    )
  }
})
