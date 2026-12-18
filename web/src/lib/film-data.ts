import { TICKET_URL } from '@/lib/game-data'

export const TRAILER_URL = 'https://www.youtube.com/watch?v=R3Q6ljUgY9s'
export const TRAILER_EMBED = 'https://www.youtube.com/embed/R3Q6ljUgY9s?autoplay=1&rel=0'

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
    'Новогодняя Москва встречается с Сахарой: школьник Волька освобождает джинна Хоттабыча — и вместе им предстоит разобраться с желаниями и найти его дочь.',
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

export const STILLS = [
  {
    src: '/assets/landing/stills/trailer-frame.jpg',
    alt: 'Кадр из трейлера «Хоттабыч»',
  },
  {
    src: '/assets/landing/stills/teaser-frame.jpg',
    alt: 'Кадр из тизера «Хоттабыч»',
  },
  {
    src: '/assets/landing/stills/poster-6x3.jpg',
    alt: 'Постер: Москва и Сахара',
  },
  {
    src: '/assets/landing/stills/carpet-banner.jpg',
    alt: 'Ковёр Хоттабыча — в кино 1 января 2027',
  },
] as const

export const NAV = [
  { id: 'home', label: 'Главная' },
  { id: 'world', label: 'Мир' },
  { id: 'characters', label: 'Персонажи' },
  { id: 'tickets', label: 'Билеты' },
] as const
