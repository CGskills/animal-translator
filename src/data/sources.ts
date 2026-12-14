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
  handling: {
    animal: 'cat',
    publisher: 'Frontiers in Veterinary Science',
    title:
      "Providing Humans With Practical, Best Practice Handling Guidelines During Human-Cat Interactions Increases Cats' Affiliative Behaviour and Reduces Aggression and Signs of Conflict",
    url: 'https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2021.714143/full',
    summary:
      'Haywood и соавт. (2021). Когда люди давали кошкам выбор и следили за их реакцией на прикосновения, исследователи реже наблюдали признаки конфликта.',
  },
  tailReview: {
    animal: 'dog',
    publisher: 'Biology Letters',
    title: 'Why do dogs wag their tails?',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10792393/',
    summary:
      'Leonetti и соавт. (2024). Обзор исследований. Виляние бывает при положительном и отрицательном возбуждении. Важны положение хвоста, ситуация и особенности собаки.',
  },
  canine: {
    animal: 'dog',
    publisher: 'Animals',
    title: 'Communication in Dogs',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6116041/',
    summary:
      'Siniscalchi и соавт. (2018). Обзор звуков, мимики и поз. Лай встречается в разных ситуациях, а отворачивание головы и облизывание губ могут сопровождать стресс.',
  },
  motion: {
    animal: 'dog',
    publisher: 'iScience',
    title:
      'Left-right asymmetry and attractor-like dynamics of dog’s tail wagging during dog-human interactions',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9356099/',
    summary:
      'Ren и соавт. (2022). В эксперименте характер виляния менялся по мере знакомства с человеком. У отдельных собак были устойчивые особенности движений.',
  },
  zoomies: {
    animal: 'dog',
    publisher: 'American Kennel Club',
    title: 'Why Does My Puppy Go Wild at Night?',
    url: 'https://www.akc.org/expert-advice/training/why-does-my-puppy-go-wild-at-night/',
    summary:
      'Короткие всплески активности с быстрым бегом, особенно у щенков, бывают связаны с игрой и возбуждением.',
  },
  dogLick: {
    animal: 'dog',
    publisher: 'American Kennel Club',
    title: 'Why Does My Dog Lick Me? Why Do Dogs Lick People?',
    url: 'https://www.akc.org/expert-advice/advice/why-is-my-dog-licking-me/',
    summary:
      'Облизывание человека может быть частью приветствия или реакцией на запах и вкус пищи на коже.',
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
  rabbitSignals: {
    animal: 'rabbit',
    publisher: 'Rabbit.org',
    title: 'Reading Your Rabbit’s Behavior',
    url: 'https://rabbit.org/behavior/reading-your-rabbits-behavior/',
    summary:
      'Наблюдения Эми Эспи. Толчок носом, положение ушей и выпад имеют разное значение в зависимости от позы и ситуации.',
  },
  bristol: {
    animal: 'rabbit',
    publisher: 'PLOS ONE',
    title:
      'Development of the Bristol Rabbit Pain Scale (BRPS): A multidimensional composite pain scale specific to rabbits (Oryctolagus cuniculus)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8195426/',
    summary:
      'Benato и соавт. (2021). При оценке боли у кроликов рассматривают несколько признаков, включая позу и активность. Приложение не проводит клиническую оценку.',
  },
  rabbitPain: {
    animal: 'rabbit',
    publisher: 'BMC Veterinary Research',
    title:
      'An investigation into how accurately UK rabbit owners identify pain in their pet rabbits',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10967183/',
    summary:
      'Исследование 2024 года. Даже владельцам бывает трудно отличить слабую боль от умеренной по наблюдаемому поведению.',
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
