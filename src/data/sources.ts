import type { Animal } from './species.ts'

type Source = {
  animal: Animal
  publisher: string
  title: string
  url: string
  summary: string
}

export const sources = {
  pdsaCat: {
    animal: 'cat',
    publisher: 'PDSA',
    title: 'Cat body language',
    url: 'https://www.pdsa.org.uk/pet-help-and-advice/looking-after-your-pet/kittens-cats/cat-body-language',
    summary:
      'Поза, движения хвоста и глаз. В разделе о мурлыканье объясняется, почему оно бывает и при удовольствии, и при тревоге или боли.',
  },
  blink: {
    animal: 'cat',
    publisher: 'Scientific Reports',
    title: 'The role of cat eye narrowing movements in cat–human communication',
    url: 'https://www.nature.com/articles/s41598-020-73426-0',
    summary:
      'Humphrey и соавт. (2020). В двух экспериментах изучали ответ кошек на медленное моргание человека. Результаты согласуются с гипотезой позитивного общения.',
  },
  cornell: {
    animal: 'cat',
    publisher: 'Cornell University',
    title: 'Feline Behavior Problems: Aggression',
    url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-behavior-problems-aggression',
    summary:
      'Разделы о страхе, игре, поглаживании и боли. Шипение, движения хвоста и положение ушей могут иметь разные причины.',
  },
  aspca: {
    animal: 'cat',
    publisher: 'ASPCA',
    title: 'Meowing and Yowling',
    url: 'https://www.aspca.org/pet-care/cat-care/common-cat-behavior-issues/meowing-and-yowling',
    summary:
      'Кошки могут мяукать при встрече, в ожидании еды или чтобы привлечь внимание человека.',
  },
  knead: {
    animal: 'cat',
    publisher: 'PetMD',
    title: 'Why Do Cats Knead?',
    url: 'https://www.petmd.com/cat/behavior/why-do-cats-knead',
    summary:
      'Перебирание лапами на мягкой поверхности связывают с расслаблением, подготовкой места для сна и запаховыми метками.',
  },
  rub: {
    animal: 'cat',
    publisher: 'PetMD',
    title: 'Why Do Cats Rub Against You?',
    url: 'https://www.petmd.com/cat/behavior/why-do-cats-rub-against-you',
    summary:
      'Кошка может тереться о ноги человека при встрече, оставлять свой запах или собирать информацию о незнакомце.',
  },
  trust: {
    animal: 'dog',
    publisher: 'Dogs Trust',
    title: 'How to Understand Your Dog’s Body Language',
    url: 'https://www.dogstrust.org.uk/dog-advice/understanding-your-dog/body-language',
    summary:
      'Признаки тревоги, дружелюбия и игры. Поклон может снимать напряжение. Рычание бывает и во время игры.',
  },
  akc: {
    animal: 'dog',
    publisher: 'American Kennel Club',
    title: 'How to Read Dog Body Language',
    url: 'https://www.akc.org/expert-advice/training/how-to-read-dog-body-language/',
    summary:
      'Виляние хвостом говорит о возбуждении. Его характер помогают понять напряжённость тела, поза и амплитуда движений.',
  },
  bark: {
    animal: 'dog',
    publisher: 'Dogs Trust',
    title: 'How to Stop Your Dog Barking: Causes & Triggers',
    url: 'https://www.dogstrust.org.uk/dog-advice/training/unwanted-behaviours/stop-your-dog-barking',
    summary:
      'Разделы о причинах лая. Среди них реакция на шум, ожидание еды, попытка привлечь внимание и игра.',
  },
  pdsaRabbit: {
    animal: 'rabbit',
    publisher: 'PDSA',
    title: 'Rabbit body language',
    url: 'https://www.pdsa.org.uk/pet-help-and-advice/looking-after-your-pet/rabbits/rabbit-body-language',
    summary:
      'Расслабленная поза и прыжки с поворотом описаны в разделе о довольных кроликах. Замирание, укрытие и топот приведены среди признаков стресса.',
  },
  rabbitOrg: {
    animal: 'rabbit',
    publisher: 'Rabbit.org',
    title: 'Rabbitspeake',
    url: 'https://rabbit.org/behavior/rabbitspeake/',
    summary:
      'Наблюдения Маринелл Харриман из House Rabbit Handbook. Описаны реакции на необычные стимулы, позы отдыха, движения зубов и прыжки.',
  },
} satisfies Record<string, Source>
export type SourceId = keyof typeof sources
