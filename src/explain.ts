import type { Cue } from './data/cues.ts'
import type { Rule } from './data/rules.ts'
import type { Situation } from './data/species.ts'

// Separate the observation from possible intent. Never quote a cue the user negated.
export function explain(rule: Rule, features: Set<Cue>, situation: Situation) {
  const has = (key: Cue) => features.has(key)
  const touch = situation === 'touch'

  if (rule.id === 'dog-energy') {
    const signs = [
      has('jump') && 'прыжки',
      has('zoom') && 'быстрый бег',
      has('bark') && 'лай',
      has('wag') && 'виляние хвостом',
    ].filter((sign): sign is string => !!sign)
    const list = new Intl.ListFormat('ru').format(signs)
    const subject = list.charAt(0).toUpperCase() + list.slice(1)
    const meaning =
      signs.length > 1
        ? subject +
          ' вместе говорят о возбуждении. Возможно, собака хочет поиграть или привлечь внимание.'
        : has('zoom')
          ? 'Короткий приступ быстрого бега может быть способом выплеснуть энергию. Это часто бывает у щенков.'
          : rule.text
    const advice = touch
      ? 'Сделайте паузу в поглаживании. Если собака расслаблена и сама тянется к руке, контакт ей, вероятно, приятен. Если отворачивается или отходит, дайте ей пространство.'
      : situation === 'meet'
        ? 'При встрече так может выглядеть радостное приветствие. Посмотрите, остаются ли движения свободными.'
        : has('wag')
          ? 'Движения хвоста сами по себе не доказывают радость. Обратите внимание, расслаблено ли тело.'
          : 'Проверьте, легко ли собака делает паузу и откликается на голос.'
    return {
      text: meaning,
      advice,
      refs: [
        ...rule.refs.filter((id) => id !== 'tailReview' || has('wag')),
        ...(has('zoom') ? ['zoomies' as const] : []),
      ],
    }
  }
  if (
    (rule.id === 'dog-worry' || rule.id === 'dog-space') &&
    (has('snarl') || has('bite') || has('lunge'))
  ) {
    return {
      text: 'Собака может пытаться остановить контакт. Особенно важно дать ей место, если она напряглась, показывает зубы или рычит.',
      advice: 'Прекратите прикосновения и спокойно увеличьте расстояние.',
    }
  }
  if (rule.id === 'dog-pause' && (has('lip') || has('turn') || has('yawn'))) {
    return {
      text: 'Отворачивание, зевки или облизывание носа при общении могут означать, что собаке некомфортно.',
      advice: touch
        ? 'Прервите поглаживание и посмотрите, захочет ли собака сама продолжить контакт.'
        : 'Оставьте собаке возможность отойти. Сравните её позу до и после паузы.',
    }
  }
  if (rule.id === 'dog-friendly' && !has('relaxed') && !has('wholeBody')) {
    return {
      text: 'Собака может радоваться контакту, но по одному движению хвоста это определить нельзя. Важны положение хвоста и напряжение тела.',
    }
  }
  if (
    rule.id === 'dog-worry' &&
    has('bark') &&
    !has('tucked') &&
    !has('retreat') &&
    !has('tense') &&
    !has('growl')
  ) {
    return {
      text:
        situation === 'noise'
          ? 'Возможно, собака реагирует на внезапный шум. Посмотрите, пытается ли она спрятаться и успокаивается ли, когда становится тихо.'
          : 'Лай может быть реакцией на что-то тревожное. Чтобы отличить страх от игры, посмотрите, пытается ли собака отойти и поджимает ли хвост.',
    }
  }
  if (rule.id === 'cat-defence' && (has('fluff') || has('arch'))) {
    return {
      text: 'Кошка может пытаться выглядеть крупнее, чтобы отпугнуть то, что её напугало. Особенно показательно сочетание выгнутой спины, распушённой шерсти и шипения.',
    }
  }
  if (rule.id === 'cat-irritation' && touch) {
    return {
      text: 'Если кошка начинает резко двигать хвостом во время ласки, прикосновения могут становиться неприятными.',
      advice: 'Сделайте паузу и дайте кошке самой решить, продолжать ли контакт.',
    }
  }
  if (rule.id === 'rabbit-joy' && has('twist')) {
    return {
      text: 'Прыжок с поворотом в воздухе похож на «бинки». Кролики часто так играют, когда чувствуют себя в безопасности.',
    }
  }
  if (rule.id === 'rabbit-pain' && has('hunch')) {
    return {
      text: 'Скрежет зубами и сгорбленная поза вместе могут указывать на дискомфорт. Свяжитесь с ветеринаром, особенно если кролик стал меньше есть или двигаться.',
    }
  }
  return { text: rule.text }
}
