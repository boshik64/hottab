export type ItemId = 'buggy' | 'jug' | 'hat'
export type PredictionId = 'lucky' | 'love' | 'money' | 'twist' | 'legend'

export type MagicItem = {
  id: ItemId
  title: string
  hint: string
  idle: string
  hover: string
  selected: string
}

export type Prediction = {
  id: PredictionId
  title: string
  text: string
}

export const TICKET_URL =
  'https://karofilm.ru/film/16727?utm_source=promo&utm_medium=hottabych&utm_campaign=helper'

export const SITE_TITLE = 'Хоттабыч — стань помощником джинна'
export const AGE_RATING = '6+'
export const DISTRIBUTOR = 'НМГ Кинопрокат'

export const ITEMS: MagicItem[] = [
  {
    id: 'buggy',
    title: 'Ковровый багги',
    hint: 'Приключения и путь по пустыне',
    idle: '/assets/items/item-buggy-idle.png?v=4',
    hover: '/assets/items/item-buggy-hover.png?v=4',
    selected: '/assets/items/item-buggy-selected.png?v=4',
  },
  {
    id: 'jug',
    title: 'Волшебный кувшин',
    hint: 'Откуда появляется Хоттабыч',
    idle: '/assets/items/item-jug-idle.png?v=4',
    hover: '/assets/items/item-jug-hover.png?v=4',
    selected: '/assets/items/item-jug-selected.png?v=4',
  },
  {
    id: 'hat',
    title: 'Головной убор',
    hint: 'Сказочный элемент образа джинна',
    idle: '/assets/items/item-hat-idle.png?v=4',
    hover: '/assets/items/item-hat-hover.png?v=4',
    selected: '/assets/items/item-hat-selected.png?v=4',
  },
]

export const PREDICTIONS: Record<PredictionId, Prediction> = {
  lucky: {
    id: 'lucky',
    title: 'ТЫ В СПИСКЕ СЧАСТЛИВЧИКОВ',
    text: 'В новом году тебя ждёт столько счастливых совпадений, что ты начнёшь подозревать в них волшебство. И будешь совершенно прав!',
  },
  love: {
    id: 'love',
    title: 'ЛЮБОВЬ УЖЕ В ПУТИ',
    text: 'В новом году тебя ждёт встреча, от которой даже у Хоттабыча защекочет сердце. Кажется, это будет что-то особенное!',
  },
  money: {
    id: 'money',
    title: 'ДЕНЬГИ, НЕ ТЕРЯЙТЕ ДОРОГУ!',
    text: 'В 2027 году твои желания станут масштабнее, а возможности — шире. Хоттабыч уже присматривает для тебя сундук побольше.',
  },
  twist: {
    id: 'twist',
    title: 'ЖДИ СЮЖЕТНЫЙ ПОВОРОТ',
    text: 'В новом году тебя ждёт событие, которое изменит привычный ход вещей. Хоттабыч советует не пропустить ни одной главы!',
  },
  legend: {
    id: 'legend',
    title: 'ЭТО БУДЕТ ЛЕГЕНДАРНО',
    text: 'В 2027 году тебя ждут приключения, о которых захочется рассказывать снова и снова. Хоттабыч уже готовит ковёр-самолёт!',
  },
}

export const PREDICTION_LIST = Object.values(PREDICTIONS)

export function getItem(id: ItemId) {
  return ITEMS.find((i) => i.id === id)!
}

export function getPrediction(id: PredictionId) {
  return PREDICTIONS[id]
}

/** Равновероятный выбор предсказания */
export function pickPrediction(): Prediction {
  const list = PREDICTION_LIST
  const idx =
    typeof crypto !== 'undefined' && crypto.getRandomValues
      ? crypto.getRandomValues(new Uint32Array(1))[0]! % list.length
      : Math.floor(Math.random() * list.length)
  return list[idx]!
}

/** Зоны пульсации на бороде (%, без линий) */
export const HAIR_SPOTS = [
  { id: 's1', x: 32, y: 52, tone: 'teal' as const },
  { id: 's2', x: 40, y: 58, tone: 'gold' as const },
  { id: 's3', x: 48, y: 54, tone: 'teal' as const },
  { id: 's4', x: 56, y: 60, tone: 'gold' as const },
  { id: 's5', x: 64, y: 55, tone: 'teal' as const },
  { id: 's6', x: 44, y: 68, tone: 'gold' as const },
  { id: 's7', x: 58, y: 70, tone: 'teal' as const },
  { id: 's8', x: 50, y: 74, tone: 'gold' as const },
] as const

export type HairSpotId = (typeof HAIR_SPOTS)[number]['id']

export const CHAR = {
  idle: '/assets/character/hottab-idle.png?v=8',
  invite: '/assets/character/hottab-invite.png?v=8',
  beard: '/assets/character/hottab-beard-focus.png?v=8',
  magic: '/assets/character/hottab-magic.png?v=8',
  success: '/assets/character/hottab-react-success.png?v=8',
  wink: '/assets/character/hottab-result-wink.png?v=8',
  happy: '/assets/character/hottab-result-happy.png?v=8',
} as const

/** Готовая анимация активации магии (2.4с, 1080×1620) */
export const MAGIC_ACTIVATE = {
  webm: '/assets/magic/magic-activate.webm',
  mp4: '/assets/magic/magic-activate.mp4',
} as const