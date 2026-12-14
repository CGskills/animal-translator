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

test('Dog: combine jumping, barking and a moving tail, including the original free input', () => {
  for (const signal of [
    'Прыгает и гавкает вертит хвостом',
    'Пёс хвостиком активно машет, подпрыгивает и тявкает',
    'Мой щенок начал прыгать, крутить хвостом и лаять',
    'Лает, вертит своим хвостом, подскакивает!',
    'гавкаит и прыгаит, виляет хвастом',
    'Тявкала и прыгала — хвостом из стороны в сторону мотала',
  ]) {
    const { candidates, found } = interpret({ animal: 'dog', situation: 'touch', signal }, [])
    assert.equal(candidates[0].rule.id, 'dog-energy', signal)
    assert.deepEqual(found.map((hit) => hit.key).sort(), ['bark', 'jump', 'wag'], signal)
    assert.equal(candidates[0].evidence, 3)
    assert.match(candidates[0].advice!, /поглаживании/)
    for (const item of found) assert(signal.includes(item.fragment))
  }
})

test('Movement during petting: check for conflicting signals before assuming excitement', () => {
  for (const extra of [
    'пятится',
    'поджимает хвост',
    'пытается убежать',
    'тело напряжено',
    'скалит зубы',
    'рычит',
    'замирает',
    'отворачивается',
  ]) {
    const { candidates } = analyse(
      'Когда глажу, прыгает и гавкает, вертит хвостом, но ' + extra,
      'dog',
    )
    assert(!candidates.some((c) => c.rule.id === 'dog-energy'), extra)
    assert(!candidates[0].rule.title.includes('Дружелюбное'), extra)
  }
  const { found } = analyse('Не гавкает и не прыгает, а просто вертит хвостом', 'dog')
  assert.deepEqual(
    found.map((h) => h.key),
    ['wag'],
  )
  assert.equal(analyse('Не лает, не прыгает и хвостом не машет', 'dog').confidence, 0)
  assert.equal(
    analyse('Гавкает и прыгает, хвост поджат', 'dog').candidates.some(
      (c) => c.rule.id === 'dog-play',
    ),
    false,
  )
  assert.equal(analyse('Не только прыгает, но и гавкает', 'dog').found.length, 2)
})

test('Inferred context is explicit, never double counted and overridden by a selected context', () => {
  const text = 'Когда я её глажу, она зевает и облизывает нос'
  const result = analyse(text, 'dog')
  assert.equal(result.context.situation, 'touch')
  assert.equal(result.context.fragment, 'глажу')
  assert.equal(result.candidates[0].rule.id, 'dog-pause')
  const manual = interpret({ animal: 'dog', situation: 'rest', signal: text }, [])
  assert.equal(manual.context.situation, 'rest')
  assert.equal(manual.candidates[0].rule.id, 'dog-everyday')
  assert.equal(analyse('Когда я глажу перед сном, мяучит').context.situation, 'none')
  assert.equal(
    analyse('Когда ухожу на работу, она скулит и воет', 'dog').candidates[0].rule.id,
    'dog-separation',
  )
  assert.equal(
    analyse('Лает, когда я достаю корм', 'dog').candidates[0].rule.id,
    'dog-attention',
  )
  assert.equal(analyse('Мурчит когда глажу').candidates[0].evidence, 2)
  assert.equal(analyse('Вчера я гладила его').confidence, 0)
})

test('Cats and rabbits: other signals and changes in word order', () => {
  const cases = [
    ['Кот выгнул спину, шерсть дыбом и шипит', 'cat', 'cat-defence'],
    ['Мурчит, но когда глажу, начинает кусаться', 'cat', 'cat-interrupt'],
    ['Мяукает перед едой', 'cat', 'cat-food'],
    ['Валяется на спине и мурчит', 'cat', 'cat-belly'],
    ['Сильно стучит задними лапками по полу после хлопка', 'rabbit', 'rabbit-alarm'],
    ['После шума задними лапами громко стучит', 'rabbit', 'rabbit-alarm'],
    ['Прыгает и разворачивается в воздухе', 'rabbit', 'rabbit-joy'],
    ['Сидит сгорбившись, громко скрипит зубами', 'rabbit', 'rabbit-pain'],
    ['Хрюкает и бегает вокруг ног', 'rabbit', 'rabbit-court'],
    ['Тычется носом и кладёт голову на пол', 'rabbit', 'rabbit-contact'],
    ['Рычит и бросается на руку', 'rabbit', 'rabbit-defence'],
  ] as const
  for (const [text, animal, id] of cases) {
    const best = analyse(text, animal).candidates[0]
    assert.equal(best?.rule.id, id, text)
    assert(best.rule.refs.every((ref) => sources[ref].animal === animal))
  }
})
