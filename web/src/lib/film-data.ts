import { TICKET_URL } from '@/lib/game-data'

export const TRAILER_URL = 'https://vk.ru/video-23482289_456246519'
export const TRAILER_EMBED =
  'https://vk.ru/video_ext.php?oid=-23482289&id=456246519&hash=a315c3b5f124f1e7&hd=4'

export const FILM = {
  title: 'Хоттабыч',
  tagline: 'Новая история старого джинна',
  premiere: '1 января 2027',
  age: '6+',
  country: 'Россия',
  genres: ['семейный', 'фэнтези', 'приключения'],
  runtimeHint: 'Новогодний прокат',
  distributor: 'НМГ Кинопрокат',
  studios: ['Art Pictures Studio', 'Лунапарк'],
  director: 'Никита Власов',
  writers: ['Никита Власов', 'Андрей Золотарёв'],
  cinematographer: 'Михаил Дементьев',
  composer: 'Кирилл Бородулев',
  ticketUrl: TICKET_URL,
  synopsis:
    'Новогодняя Москва встречается с пустыней: школьник Волька, непросто переживающий развод родителей, случайно освобождает заколдованного джинна Хоттабыча, который мечтает стать человеком и найти свою дочь. Их жизни неожиданно связываются одной «волей» — и теперь им вместе предстоит разобраться со своими желаниями, обрести настоящих друзей, сразиться с могущественным колдуном из прошлого, и самое сложное — повзрослеть.',
} as const

export type CastMember = {
  id: string
  name: string
  role: string
  image: string
  imageFallback: string
}

export const CAST: CastMember[] = [
  {
    id: 'bondarchuk',
    name: 'Фёдор Бондарчук',
    role: 'Хоттабыч',
    image: '/assets/landing/cast/bondarchuk.webp',
    imageFallback: '/assets/landing/cast/bondarchuk.png',
  },
  {
    id: 'grigoriev',
    name: 'Марк Григорьев',
    role: 'Волька',
    image: '/assets/landing/cast/grigoriev.webp',
    imageFallback: '/assets/landing/cast/grigoriev.png',
  },
  {
    id: 'popov',
    name: 'Тимофей Попович',
    role: 'Исмаил',
    image: '/assets/landing/cast/popov.webp',
    imageFallback: '/assets/landing/cast/popov.png',
  },
  {
    id: 'denisova',
    name: 'Полина Денисова',
    role: 'дочь Хоттабыча',
    image: '/assets/landing/cast/denisova.webp',
    imageFallback: '/assets/landing/cast/denisova.png',
  },
  {
    id: 'sinii',
    name: 'Синий',
    role: 'волшебный спутник',
    image: '/assets/landing/cast/sinii.webp',
    imageFallback: '/assets/landing/cast/sinii.png',
  },
]

export type FilmFrame = {
  id: string
  thumb: string
  src: string
  alt: string
  width: number
  height: number
}

export const FILM_FRAMES: FilmFrame[] = [
  {
    id: 'dune',
    thumb: '/assets/landing/frames/frame-01-sm.webp',
    src: '/assets/landing/frames/frame-01.webp',
    alt: 'Волька спускается по песчаной дюне',
    width: 1024,
    height: 428,
  },
  {
    id: 'wreck',
    thumb: '/assets/landing/frames/frame-02-sm.webp',
    src: '/assets/landing/frames/frame-02.webp',
    alt: 'Герои у обломков самолёта в пустыне',
    width: 1024,
    height: 428,
  },
  {
    id: 'dynamo',
    thumb: '/assets/landing/frames/frame-03-sm.webp',
    src: '/assets/landing/frames/frame-03.webp',
    alt: 'Толпа в хоккейной форме на пыльной улице',
    width: 1024,
    height: 428,
  },
  {
    id: 'bazaar-guard',
    thumb: '/assets/landing/frames/frame-04-sm.webp',
    src: '/assets/landing/frames/frame-04.webp',
    alt: 'Волька среди стражи восточного города',
    width: 1024,
    height: 428,
  },
  {
    id: 'sunset-street',
    thumb: '/assets/landing/frames/frame-05-sm.webp',
    src: '/assets/landing/frames/frame-05.webp',
    alt: 'Двое идут по улице в закатном свете',
    width: 1024,
    height: 428,
  },
  {
    id: 'pool-arch',
    thumb: '/assets/landing/frames/frame-06-sm.webp',
    src: '/assets/landing/frames/frame-06.webp',
    alt: 'Бассейн у арки с видом на пустыню',
    width: 1024,
    height: 428,
  },
  {
    id: 'caravan',
    thumb: '/assets/landing/frames/frame-07-sm.webp',
    src: '/assets/landing/frames/frame-07.webp',
    alt: 'Караван с хоккеистами и воинами пустыни',
    width: 1024,
    height: 428,
  },
  {
    id: 'dunes-lookout',
    thumb: '/assets/landing/frames/frame-08-sm.webp',
    src: '/assets/landing/frames/frame-08.webp',
    alt: 'Девушка смотрит на море песчаных дюн',
    width: 1024,
    height: 428,
  },
  {
    id: 'camp',
    thumb: '/assets/landing/frames/frame-09-sm.webp',
    src: '/assets/landing/frames/frame-09.webp',
    alt: 'Волька в лагере среди пустыни',
    width: 1024,
    height: 428,
  },
]

export function shuffleFrames(frames: readonly FilmFrame[]): FilmFrame[] {
  const next = [...frames]
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const current = next[i]
    const swap = next[j]
    if (!current || !swap) continue
    next[i] = swap
    next[j] = current
  }
  return next
}

export const NAV = [
  { id: 'home', label: 'Главная' },
  { id: 'world', label: 'Мир' },
  { id: 'characters', label: 'Персонажи' },
  { id: 'tickets', label: 'Билеты' },
] as const
