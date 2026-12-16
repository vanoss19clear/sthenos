import type {
  Announcement,
  AuthUser,
  CoachProfile,
  CoachReview,
  CoachSubscription,
  CoachWithSubscription,
  CommunityPost,
  EventItem,
  Exercise,
  Notification,
  PaymentOrder,
  Program,
  ProgressRecord,
} from '../../shared/types'
import {
  articles as seedArticles,
  coachEnquiries as seedEnquiries,
  coaches as seedCoaches,
  coachPlans,
  coachReviews as seedReviews,
  communityPosts as seedPosts,
  events as seedEvents,
  orders as seedOrders,
  paymentSettings as seedPaymentSettings,
} from '../../shared/seed/content'
import { testimonials as seedTestimonials } from '../../shared/seed/categories'
import { exercises as seedExercisesBase } from '../../shared/seed/exercises'
import { exercisesMore } from '../../shared/seed/exercises-more'
import { programs as seedPrograms } from '../../shared/seed/programs'

const allSeedExercises: Exercise[] = [...seedExercisesBase, ...exercisesMore]

// Map generated high-resolution photography onto primary visual slots when local seed image is empty
const programImageBySlug: Record<string, string> = {
  'first-pull-up': '/images/sthenos/program_muscle_up.jpg',
  'foundation-strength': '/images/sthenos/hero_calisthenics_athlete.jpg',
  'planche-roadmap': '/images/sthenos/program_planche_rings.jpg',
  'handstand-basics': '/images/sthenos/hero.jpg',
  'handstand-balance': '/images/sthenos/hero.jpg',
  'mobility-reset': '/images/sthenos/hero_calisthenics_athlete.jpg',
  'muscle-up-unlock': '/images/sthenos/program_muscle_up.jpg',
  'front-lever-mastery': '/images/sthenos/event_streetlifting_arena.jpg',
}

const programImageCycle = [
  '/images/sthenos/program_muscle_up.jpg',
  '/images/sthenos/hero.jpg',
  '/images/sthenos/program_planche_rings.jpg',
  '/images/sthenos/hero_calisthenics_athlete.jpg',
  '/images/sthenos/event_streetlifting_arena.jpg',
]

const coachImageOverrides: Record<string, string> = {
  'coach-adam': '/images/sthenos/coach-adam.jpg',
  'coach-karim': '/images/sthenos/coach-karim.jpg',
  'coach-lina': '/images/sthenos/coach_head_portrait.jpg',
}

const enrichedPrograms: Program[] = seedPrograms.map((p, index) => ({
  ...p,
  image_url:
    p.image_url ||
    programImageBySlug[p.slug] ||
    programImageCycle[index % programImageCycle.length],
  total_sessions: p.workout_blocks.reduce((acc, b) => acc + b.sessions.length, 0),
}))

const enrichedCoaches: CoachProfile[] = seedCoaches.map((c) => ({
  ...c,
  image_url: coachImageOverrides[c.id] || c.image_url || '/images/sthenos/coach_head_portrait.jpg',
}))

const enrichedEvents: EventItem[] = seedEvents.map((e, idx) => ({
  ...e,
  image_url:
    e.image_url ||
    (idx === 0
      ? '/images/sthenos/event_streetlifting_arena.jpg'
      : '/images/sthenos/hero_calisthenics_athlete.jpg'),
}))

const enrichedArticles = seedArticles.map((a, idx) => ({
  ...a,
  image_url:
    a.image_url ||
    (idx % 2 === 0
      ? '/images/sthenos/program_planche_rings.jpg'
      : '/images/sthenos/program_muscle_up.jpg'),
}))

const STORAGE_KEY = 'sthenos_preview_state_v2'

type DemoState = {
  user: AuthUser | null
  enrollments: Record<string, { id: string; completed_sessions: number; started_at: string; last_session_at: string | null }>
  checkins: string[]
  progress: ProgressRecord[]
  orders: PaymentOrder[]
  posts: CommunityPost[]
  reviews: CoachReview[]
  enquiries: typeof seedEnquiries
  notifications: Notification[]
  announcements: Announcement[]
  coaches: CoachProfile[]
  subscriptions: CoachSubscription[]
  programs: Program[]
  exercises: Exercise[]
  events: EventItem[]
  articles: typeof enrichedArticles
  settings: typeof seedPaymentSettings
}

const defaultProgress: ProgressRecord[] = [
  {
    id: 'prg-1',
    user_id: 'u-athlete',
    body_weight: 74.8,
    planche_level: 'Planche lean',
    front_lever_level: 'Tuck',
    pullup_max: 11,
    dip_max: 16,
    muscleup_max: 1,
    weighted_pullup_max: 15,
    weighted_dip_max: 20,
    notes: 'Baseline testing session after wrist prep.',
    record_date: '2026-10-10',
  },
  {
    id: 'prg-2',
    user_id: 'u-athlete',
    body_weight: 74.2,
    planche_level: 'Tuck',
    front_lever_level: 'Tuck',
    pullup_max: 13,
    dip_max: 19,
    muscleup_max: 2,
    weighted_pullup_max: 20,
    weighted_dip_max: 25,
    notes: 'Clean chest-to-bar reps, zero elbow flare.',
    record_date: '2026-11-05',
  },
  {
    id: 'prg-3',
    user_id: 'u-athlete',
    body_weight: 73.6,
    planche_level: 'Advanced Tuck',
    front_lever_level: 'Advanced Tuck',
    pullup_max: 15,
    dip_max: 22,
    muscleup_max: 4,
    weighted_pullup_max: 25,
    weighted_dip_max: 32,
    notes: '4s tuck planche hold with full protraction.',
    record_date: '2026-12-01',
  },
  {
    id: 'prg-4',
    user_id: 'u-athlete',
    body_weight: 73.4,
    planche_level: 'Straddle',
    front_lever_level: 'Advanced Tuck',
    pullup_max: 16,
    dip_max: 24,
    muscleup_max: 5,
    weighted_pullup_max: 27.5,
    weighted_dip_max: 35,
    notes: 'Straddle open 3s on oak parallettes.',
    record_date: '2026-12-14',
  },
]

const todayStr = new Date().toISOString().slice(0, 10)
const yesterdayStr = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
const twoDaysStr = new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10)

const defaultSubscriptions: CoachSubscription[] = [
  {
    id: 'sub-coach-adam',
    coach_id: 'coach-adam',
    plan_id: 'pro',
    period: 'yearly',
    amount: 30000,
    currency: 'DZD',
    payment_method: 'ccp',
    receipt_url: '',
    status: 'active',
    started_at: '2026-06-01',
    expires_at: '2027-06-01',
    admin_notes: 'Founding coach batch',
    founding: 1,
    created_at: '2026-06-01',
  },
  {
    id: 'sub-coach-karim',
    coach_id: 'coach-karim',
    plan_id: 'coach',
    period: 'yearly',
    amount: 15000,
    currency: 'DZD',
    payment_method: 'baridimob',
    receipt_url: '',
    status: 'active',
    started_at: '2026-09-01',
    expires_at: '2027-09-01',
    admin_notes: 'Verified BaridiMob receipt',
    founding: 1,
    created_at: '2026-09-01',
  },
  {
    id: 'sub-coach-lina',
    coach_id: 'coach-lina',
    plan_id: 'pro',
    period: 'monthly',
    amount: 3000,
    currency: 'DZD',
    payment_method: 'ccp',
    receipt_url: '',
    status: 'pending',
    started_at: '',
    expires_at: '',
    admin_notes: '',
    founding: 0,
    created_at: yesterdayStr,
  },
]

function defaultState(): DemoState {
  return {
    user: null,
    enrollments: {
      'pr-first-pull-up': {
        id: 'enr-1',
        completed_sessions: 3,
        started_at: '2026-11-28T09:00:00Z',
        last_session_at: `${yesterdayStr}T18:10:00Z`,
      },
      'pr-foundation-strength': {
        id: 'enr-2',
        completed_sessions: 2,
        started_at: '2026-12-04T09:00:00Z',
        last_session_at: `${twoDaysStr}T17:30:00Z`,
      },
    },
    checkins: [yesterdayStr, twoDaysStr],
    progress: defaultProgress,
    orders: seedOrders,
    posts: seedPosts,
    reviews: seedReviews,
    enquiries: seedEnquiries,
    notifications: [
      {
        id: 'ntf-1',
        user_id: 'u-athlete',
        kind: 'offer',
        title: 'Block 2 Unlocked',
        body: 'Foundation Strength Week 2 is ready in your training queue.',
        link: '/today',
        read: 0,
        created_at: new Date().toISOString(),
      },
      {
        id: 'ntf-2',
        user_id: 'u-athlete',
        kind: 'event',
        title: 'Sétif Streetlifting Open',
        body: 'Registration closes this Friday. Weigh-in starts 08:30.',
        link: '/events',
        read: 1,
        created_at: '2026-12-12T10:00:00Z',
      },
    ],
    announcements: [
      {
        id: 'ann-1',
        kind: 'event',
        audience: 'all',
        title: 'Winter Sétif Streetlifting Open',
        body: 'Weigh-in starts at 08:30 sharp. Bring chalk and belt.',
        link: '/events',
        sent_by: 'u-admin',
        recipients: 148,
        emails_sent: 121,
        emails_failed: 0,
        created_at: '2026-12-10T10:00:00Z',
      },
    ],
    coaches: enrichedCoaches,
    subscriptions: defaultSubscriptions,
    programs: enrichedPrograms,
    exercises: allSeedExercises,
    events: enrichedEvents,
    articles: enrichedArticles,
    settings: seedPaymentSettings,
  }
}

function loadState(): DemoState {
  if (typeof localStorage === 'undefined') return defaultState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as Partial<DemoState>
    return { ...defaultState(), ...parsed }
  } catch {
    return defaultState()
  }
}

function saveState(state: DemoState) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota errors
  }
}

function daysUntil(dateStr: string): number {
  if (!dateStr) return 0
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / 86_400_000))
}

function buildSubscriptionView(state: DemoState, coachId: string) {
  const active = state.subscriptions.find((s) => s.coach_id === coachId && s.status === 'active')
  if (!active) return null
  const plan = coachPlans.find((p) => p.id === active.plan_id) ?? coachPlans[0]
  const days = daysUntil(active.expires_at) || 180
  return {
    subscription: active,
    plan,
    is_active: true,
    pro: plan.pro,
    founding: Boolean(active.founding),
    days_left: days,
    service_limit: plan.service_limit,
  }
}

function coachWithSub(state: DemoState, coach: CoachProfile): CoachWithSubscription {
  return {
    ...coach,
    views: coach.id === 'coach-adam' ? 1420 : coach.id === 'coach-karim' ? 980 : 640,
    subscription: buildSubscriptionView(state, coach.id),
  }
}

const demoUsers: Record<string, AuthUser> = {
  'athlete@sthenos.dz': {
    id: 'u-athlete',
    email: 'athlete@sthenos.dz',
    name: 'Yacine Belkacem',
    role: 'athlete',
    email_verified: true,
    created_at: '2026-09-01',
  },
  'coach@sthenos.dz': {
    id: 'u-coach',
    email: 'coach@sthenos.dz',
    name: 'Adam Benali',
    role: 'coach',
    coach_id: 'coach-adam',
    coach_status: 'approved',
    email_verified: true,
    created_at: '2026-06-01',
  },
  'admin@sthenos.dz': {
    id: 'u-admin',
    email: 'admin@sthenos.dz',
    name: 'Moussaab Mehri',
    role: 'admin',
    coach_id: 'coach-adam',
    coach_status: 'approved',
    email_verified: true,
    created_at: '2026-01-01',
  },
}

function flattenSessions(program: Program) {
  return program.workout_blocks.flatMap((block) =>
    block.sessions.map((session) => ({ ...session, block: block.title, weeks: block.weeks })),
  )
}

function activeCoachForUser(state: DemoState): CoachProfile | null {
  if (state.user?.coach_id) {
    const byId = state.coaches.find((c) => c.id === state.user?.coach_id)
    if (byId) return byId
  }
  if (state.user?.role === 'coach' || state.user?.role === 'admin') {
    return state.coaches[0] ?? null
  }
  return null
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export class DemoApiError extends Error {
  status: number
  code?: string
  constructor(message: string, status: number, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function demoApi<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const url = new URL(path, 'https://sthenos.local')
  const pathname = url.pathname
  const qs = url.searchParams
  const state = loadState()
  const payload = (body ?? {}) as Record<string, unknown>

  // ------------------------------- Auth ------------------------------------
  if (pathname === '/auth/me') {
    return { user: state.user } as T
  }
  if (pathname === '/auth/providers') {
    return { google: false, email_code: true, email_configured: false } as T
  }
  if (pathname === '/auth/login' && method === 'POST') {
    const email = String(payload.email ?? '').trim().toLowerCase()
    const password = String(payload.password ?? '')
    if (!email || !password) throw new DemoApiError('Enter your email and password.', 400)
    const matched = demoUsers[email]
    if (matched) {
      state.user = matched
      saveState(state)
      return { user: matched } as T
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new DemoApiError('Enter a valid email address.', 400)
    const user: AuthUser = {
      id: 'u-athlete',
      email,
      name: email.split('@')[0],
      role: 'athlete',
      email_verified: true,
      created_at: new Date().toISOString(),
    }
    state.user = user
    saveState(state)
    return { user } as T
  }
  if (pathname === '/auth/signup' && method === 'POST') {
    const name = String(payload.name ?? '').trim()
    const email = String(payload.email ?? '').trim().toLowerCase()
    const password = String(payload.password ?? '')
    if (name.length < 2) throw new DemoApiError('Enter your name.', 400)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new DemoApiError('Enter a valid email address.', 400)
    if (password.length < 8) throw new DemoApiError('Use at least 8 characters for the password.', 400)
    const user: AuthUser = {
      id: 'u-athlete',
      email,
      name,
      role: 'athlete',
      email_verified: false,
      created_at: new Date().toISOString(),
    }
    state.user = user
    saveState(state)
    return {
      user,
      verification: {
        message: 'Verification preview active — enter code 123456 or continue straight to your dashboard.',
        email_configured: false,
        devCode: '123456',
      },
    } as T
  }
  if (pathname === '/auth/logout' && method === 'POST') {
    state.user = null
    saveState(state)
    return { ok: true } as T
  }
  if (pathname === '/auth/code/request' && method === 'POST') {
    return { ok: true, message: 'Preview verification code generated.', devCode: '123456', email_configured: false } as T
  }
  if (pathname === '/auth/code/verify' && method === 'POST') {
    const email = String(payload.email ?? 'athlete@sthenos.dz').trim().toLowerCase()
    const user = demoUsers[email] ?? {
      id: 'u-athlete',
      email,
      name: email.split('@')[0],
      role: 'athlete' as const,
      email_verified: true,
      created_at: new Date().toISOString(),
    }
    state.user = user
    saveState(state)
    return { ok: true, user } as T
  }
  if (pathname === '/auth/verify/send' && method === 'POST') {
    return { ok: true, message: 'Preview verification code generated.', devCode: '123456' } as T
  }
  if (pathname === '/auth/verify/confirm' && method === 'POST') {
    if (String(payload.code ?? '').trim().length !== 6) {
      throw new DemoApiError('Enter the 6-digit verification code.', 400)
    }
    if (state.user) {
      state.user = { ...state.user, email_verified: true }
      saveState(state)
    }
    return { ok: true, user: state.user } as T
  }
  if (pathname === '/auth/forgot' && method === 'POST') {
    return {
      ok: true,
      message: 'Preview reset link created below.',
      resetPath: '/reset-password?token=preview-token',
      email_configured: false,
    } as T
  }
  if (pathname === '/auth/reset' && method === 'POST') {
    return { ok: true } as T
  }

  // -------------------------- Public Home & Catalogue ----------------------
  if (pathname === '/home') {
    const featured = state.programs.filter((p) => p.featured).slice(0, 4)
    return {
      programs: featured.length ? featured : state.programs.slice(0, 4),
      coaches: state.coaches.filter((c) => c.verified === 'approved').map((c) => coachWithSub(state, c)),
      articles: state.articles.slice(0, 3),
      events: state.events.slice(0, 3),
      testimonials: seedTestimonials,
      counts: {
        programs: state.programs.length,
        exercises: state.exercises.length,
        coaches: state.coaches.filter((c) => c.verified === 'approved').length,
        athletes: 148,
      },
    } as T
  }

  if (pathname === '/programs') {
    const q = (qs.get('q') ?? '').toLowerCase()
    const difficulty = qs.get('difficulty') ?? ''
    const category = qs.get('category') ?? ''
    const access = qs.get('access') ?? ''
    const sort = qs.get('sort') ?? ''
    let list = [...state.programs]
    if (q) list = list.filter((p) => [p.title, p.subtitle, p.description, ...p.tags].join(' ').toLowerCase().includes(q))
    if (difficulty) list = list.filter((p) => p.difficulty === difficulty)
    if (category) list = list.filter((p) => p.category === category)
    if (access === 'free') list = list.filter((p) => !p.premium)
    if (access === 'premium') list = list.filter((p) => p.premium)
    if (sort === 'price-low') list.sort((a, b) => a.price - b.price)
    return { programs: list, total: list.length } as T
  }

  if (pathname.startsWith('/programs/') && method === 'GET') {
    const slug = pathname.replace('/programs/', '')
    const program = state.programs.find((p) => p.slug === slug || p.id === slug)
    if (!program) throw new DemoApiError('Program not found.', 404)
    const enrollment = state.enrollments[program.id] ?? null
    const total = flattenSessions(program).length
    const unlocked = !program.premium || state.orders.some((o) => o.program_id === program.id && o.status === 'paid')
    return {
      program: { ...program, total_sessions: total, locked_blocks: unlocked ? 0 : Math.max(0, program.workout_blocks.length - 1) },
      unlocked,
      enrollment,
    } as T
  }

  if (pathname === '/exercises') {
    const q = (qs.get('q') ?? '').toLowerCase()
    const difficulty = qs.get('difficulty') ?? ''
    const category = qs.get('category') ?? ''
    const muscle = qs.get('muscle') ?? ''
    const muscles = Array.from(new Set(state.exercises.flatMap((e) => e.target_muscles))).sort()
    let list = state.exercises
    if (q) list = list.filter((e) => [e.name, e.description, e.category, ...e.target_muscles].join(' ').toLowerCase().includes(q))
    if (difficulty) list = list.filter((e) => e.difficulty === difficulty)
    if (category) list = list.filter((e) => e.category === category)
    if (muscle) list = list.filter((e) => e.target_muscles.includes(muscle))
    return { exercises: list, total: list.length, muscles } as T
  }

  if (pathname.startsWith('/exercises/')) {
    const slug = pathname.replace('/exercises/', '')
    const exercise = state.exercises.find((e) => e.slug === slug || e.id === slug)
    if (!exercise) throw new DemoApiError('Exercise not found.', 404)
    return {
      exercise,
      related: state.exercises.filter((e) => e.category === exercise.category && e.id !== exercise.id).slice(0, 4),
    } as T
  }

  if (pathname === '/coaches') {
    const q = (qs.get('q') ?? '').toLowerCase()
    const city = qs.get('city') ?? ''
    const specialty = qs.get('specialty') ?? ''
    const band = qs.get('band') ?? ''
    const sort = qs.get('sort') ?? 'placement'
    let list = state.coaches.filter((c) => c.verified === 'approved').map((c) => coachWithSub(state, c))
    const cities = Array.from(new Set(list.map((c) => c.city)))
    const specialties = Array.from(new Set(list.flatMap((c) => c.specialties)))
    if (q) list = list.filter((c) => [c.full_name, c.city, c.bio, ...c.specialties].join(' ').toLowerCase().includes(q))
    if (city) list = list.filter((c) => c.city === city)
    if (specialty) list = list.filter((c) => c.specialties.includes(specialty))
    if (band === 'low') list = list.filter((c) => c.hourly_rate <= 2500)
    if (band === 'mid') list = list.filter((c) => c.hourly_rate > 2500 && c.hourly_rate <= 4000)
    if (band === 'high') list = list.filter((c) => c.hourly_rate > 4000)
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating)
    if (sort === 'price-low') list.sort((a, b) => a.hourly_rate - b.hourly_rate)
    if (sort === 'popular') list.sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    return { coaches: list, total: list.length, cities, specialties } as T
  }

  if (pathname.startsWith('/coaches/') && pathname.endsWith('/view') && method === 'POST') {
    return { ok: true } as T
  }

  if (pathname.startsWith('/coaches/') && (pathname.endsWith('/enquiries') || pathname.endsWith('/enquire')) && method === 'POST') {
    const slug = pathname.replace('/coaches/', '').replace('/enquiries', '').replace('/enquire', '')
    const coach = state.coaches.find((c) => c.slug === slug || c.id === slug)
    if (!coach) throw new DemoApiError('Coach not found.', 404)
    state.enquiries.unshift({
      id: `enq-${Date.now()}`,
      coach_id: coach.id,
      program_focus: String(payload.program_focus ?? 'General coaching'),
      message: String(payload.message ?? ''),
      client_name: state.user?.name ?? String(payload.client_name ?? 'Athlete'),
      client_email: state.user?.email ?? String(payload.client_email ?? 'athlete@sthenos.dz'),
      status: 'new',
      created_at: new Date().toISOString(),
    })
    saveState(state)
    return { ok: true, message: 'Enquiry sent to the coach.' } as T
  }

  if (pathname.startsWith('/coaches/') && pathname.endsWith('/reviews') && method === 'POST') {
    const slug = pathname.replace('/coaches/', '').replace('/reviews', '')
    const coach = state.coaches.find((c) => c.slug === slug || c.id === slug)
    if (!coach) throw new DemoApiError('Coach not found.', 404)
    const review: CoachReview = {
      id: `rev-${Date.now()}`,
      coach_id: coach.id,
      author_name: state.user?.name ?? 'STHENOS Athlete',
      author_id: state.user?.id ?? null,
      rating: Number(payload.rating ?? 5),
      content: String(payload.content ?? ''),
      created_at: new Date().toISOString(),
    }
    state.reviews.unshift(review)
    const coachReviewsList = state.reviews.filter((r) => r.coach_id === coach.id)
    const avg = coachReviewsList.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, coachReviewsList.length)
    state.coaches = state.coaches.map((c) =>
      c.id === coach.id ? { ...c, rating: Number(avg.toFixed(1)), review_count: coachReviewsList.length } : c,
    )
    saveState(state)
    return { review } as T
  }

  if (pathname.startsWith('/coaches/')) {
    const slug = pathname.replace('/coaches/', '')
    const coach = state.coaches.find((c) => c.slug === slug || c.id === slug)
    if (!coach) throw new DemoApiError('Coach not found.', 404)
    return {
      coach: coachWithSub(state, coach),
      reviews: state.reviews.filter((r) => r.coach_id === coach.id),
    } as T
  }

  if (pathname === '/events') {
    const status = qs.get('status') ?? ''
    const list = status ? state.events.filter((e) => e.status === status) : state.events
    return { events: list, total: list.length } as T
  }
  if (pathname.startsWith('/events/')) {
    const slug = pathname.replace('/events/', '')
    const event = state.events.find((e) => e.slug === slug || e.id === slug)
    if (!event) throw new DemoApiError('Event not found.', 404)
    return { event } as T
  }

  if (pathname === '/articles') {
    const category = qs.get('category') ?? ''
    const list = category ? state.articles.filter((a) => a.category === category) : state.articles
    return { articles: list, total: list.length, categories: Array.from(new Set(state.articles.map((a) => a.category))) } as T
  }
  if (pathname.startsWith('/articles/')) {
    const slug = pathname.replace('/articles/', '')
    const article = state.articles.find((a) => a.slug === slug || a.id === slug)
    if (!article) throw new DemoApiError('Article not found.', 404)
    const locked = Boolean(article.premium && !state.user)
    return { article, locked, related: state.articles.filter((a) => a.id !== article.id).slice(0, 2) } as T
  }

  if (pathname === '/payment-settings' || pathname === '/settings/payments') {
    return { settings: state.settings } as T
  }

  if (pathname === '/search') {
    const q = (qs.get('q') ?? '').toLowerCase()
    return {
      programs: state.programs.filter((p) => p.title.toLowerCase().includes(q)).slice(0, 4).map((p) => ({ title: p.title, slug: p.slug, subtitle: p.subtitle })),
      exercises: state.exercises.filter((e) => e.name.toLowerCase().includes(q)).slice(0, 4).map((e) => ({ title: e.name, slug: e.slug, subtitle: e.category })),
      articles: state.articles.filter((a) => a.title.toLowerCase().includes(q)).slice(0, 4).map((a) => ({ title: a.title, slug: a.slug, subtitle: a.category })),
      coaches: state.coaches.filter((c) => c.full_name.toLowerCase().includes(q)).slice(0, 4).map((c) => ({ title: c.full_name, slug: c.slug, subtitle: c.city })),
    } as T
  }

  if (pathname === '/contact' && method === 'POST') {
    return { ok: true, message: 'Message received. We reply within two working days.' } as T
  }

  // ------------------------------ Athlete (/me/*) --------------------------
  if (pathname === '/me/dashboard' || pathname === '/athlete/dashboard') {
    const enrolledList = Object.entries(state.enrollments)
      .map(([programId, meta]) => {
        const p = state.programs.find((item) => item.id === programId)
        if (!p) return null
        const total = flattenSessions(p).length
        return {
          ...p,
          completed_sessions: meta.completed_sessions,
          total_sessions: total,
          progress: total ? Math.min(100, Math.round((meta.completed_sessions / total) * 100)) : 0,
          started_at: meta.started_at,
          last_session_at: meta.last_session_at,
        }
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))

    const primary = enrolledList[0]
    let nextSession = null
    if (primary) {
      const flat = flattenSessions(primary)
      if (flat.length) {
        const idx = Math.min(primary.completed_sessions, flat.length - 1)
        nextSession = {
          program_title: primary.title,
          program_slug: primary.slug,
          program_id: primary.id,
          title: flat[idx].title,
          block: flat[idx].block,
          weeks: flat[idx].weeks,
          focus: flat[idx].focus,
          items: flat[idx].items,
          index: idx,
          total: flat.length,
        }
      }
    }

    return {
      enrollments: enrolledList,
      next_session: nextSession,
      latest_progress: state.progress[state.progress.length - 1] ?? null,
      recent_orders: state.orders.slice(0, 3),
      post_count: state.posts.length,
      checkins: state.checkins,
      checked_in_today: state.checkins.includes(todayStr),
    } as T
  }

  if (pathname === '/me/programs' || pathname === '/athlete/programs') {
    const list = Object.entries(state.enrollments)
      .map(([programId, meta]) => {
        const p = state.programs.find((item) => item.id === programId)
        if (!p) return null
        const total = flattenSessions(p).length
        return {
          ...p,
          completed_sessions: meta.completed_sessions,
          total_sessions: total,
          progress: total ? Math.min(100, Math.round((meta.completed_sessions / total) * 100)) : 0,
          started_at: meta.started_at,
          last_session_at: meta.last_session_at,
        }
      })
      .filter(Boolean)
    return { programs: list } as T
  }

  if ((pathname.startsWith('/me/programs/') || pathname.startsWith('/athlete/programs/')) && pathname.endsWith('/start') && method === 'POST') {
    const key = pathname.replace('/me/programs/', '').replace('/athlete/programs/', '').replace('/start', '')
    const p = state.programs.find((item) => item.id === key || item.slug === key)
    if (!p) throw new DemoApiError('Program not found.', 404)
    if (!state.enrollments[p.id]) {
      state.enrollments[p.id] = {
        id: `enr-${Date.now()}`,
        completed_sessions: 0,
        started_at: new Date().toISOString(),
        last_session_at: null,
      }
      saveState(state)
    }
    return { ok: true, program_slug: p.slug } as T
  }

  if ((pathname.startsWith('/me/programs/') || pathname.startsWith('/athlete/programs/')) && pathname.endsWith('/session') && method === 'POST') {
    const key = pathname.replace('/me/programs/', '').replace('/athlete/programs/', '').replace('/session', '')
    const p = state.programs.find((item) => item.id === key || item.slug === key)
    const id = p?.id ?? key
    const current = state.enrollments[id] ?? {
      id: `enr-${Date.now()}`,
      completed_sessions: 0,
      started_at: new Date().toISOString(),
      last_session_at: null,
    }
    current.completed_sessions += 1
    current.last_session_at = new Date().toISOString()
    state.enrollments[id] = current
    if (!state.checkins.includes(todayStr)) state.checkins.unshift(todayStr)
    saveState(state)
    return { ok: true, completed_sessions: current.completed_sessions } as T
  }

  if ((pathname === '/me/checkins' || pathname === '/athlete/checkin') && method === 'POST') {
    if (!state.checkins.includes(todayStr)) state.checkins.unshift(todayStr)
    saveState(state)
    return { ok: true, checkins: state.checkins } as T
  }

  if (pathname === '/me/progress' || pathname === '/athlete/progress') {
    if (method === 'POST') {
      const rec: ProgressRecord = {
        id: `prg-${Date.now()}`,
        user_id: state.user?.id ?? 'u-athlete',
        body_weight: payload.body_weight ? Number(payload.body_weight) : null,
        planche_level: String(payload.planche_level ?? 'None'),
        front_lever_level: String(payload.front_lever_level ?? 'None'),
        pullup_max: payload.pullup_max ? Number(payload.pullup_max) : null,
        dip_max: payload.dip_max ? Number(payload.dip_max) : null,
        muscleup_max: payload.muscleup_max ? Number(payload.muscleup_max) : null,
        weighted_pullup_max: payload.weighted_pullup_max ? Number(payload.weighted_pullup_max) : null,
        weighted_dip_max: payload.weighted_dip_max ? Number(payload.weighted_dip_max) : null,
        notes: String(payload.notes ?? ''),
        record_date: String(payload.record_date ?? todayStr),
      }
      state.progress.push(rec)
      saveState(state)
      return { record: rec } as T
    }
    return { records: state.progress } as T
  }

  if ((pathname.startsWith('/me/progress/') || pathname.startsWith('/athlete/progress/')) && method === 'DELETE') {
    const id = pathname.replace('/me/progress/', '').replace('/athlete/progress/', '')
    state.progress = state.progress.filter((r) => r.id !== id)
    saveState(state)
    return { ok: true } as T
  }

  if (pathname === '/me/community' || pathname === '/athlete/community') {
    if (method === 'POST') {
      const post: CommunityPost = {
        id: `post-${Date.now()}`,
        content: String(payload.content ?? ''),
        author_name: state.user?.name ?? 'Athlete',
        author_id: state.user?.id ?? 'u-athlete',
        post_type: (payload.post_type as CommunityPost['post_type']) ?? 'progress',
        likes: 0,
        image_url: '',
        created_at: new Date().toISOString(),
        liked: false,
      }
      state.posts.unshift(post)
      saveState(state)
      return { post } as T
    }
    return { posts: state.posts } as T
  }

  if ((pathname.startsWith('/me/community/') || pathname.startsWith('/athlete/community/')) && pathname.endsWith('/like') && method === 'POST') {
    const id = pathname.replace('/me/community/', '').replace('/athlete/community/', '').replace('/like', '')
    let liked = false
    state.posts = state.posts.map((p) => {
      if (p.id !== id) return p
      liked = !p.liked
      return { ...p, liked, likes: p.liked ? Math.max(0, p.likes - 1) : p.likes + 1 }
    })
    saveState(state)
    return { ok: true, liked } as T
  }

  if ((pathname.startsWith('/me/community/') || pathname.startsWith('/athlete/community/')) && method === 'DELETE') {
    const id = pathname.replace('/me/community/', '').replace('/athlete/community/', '')
    state.posts = state.posts.filter((p) => p.id !== id)
    saveState(state)
    return { ok: true } as T
  }

  if (pathname === '/me/orders' || pathname === '/athlete/orders') {
    if (method === 'POST') {
      const prog = state.programs.find((p) => p.id === payload.program_id)
      const order: PaymentOrder = {
        id: `order-${Date.now()}`,
        user_id: state.user?.id ?? 'u-athlete',
        program_id: String(payload.program_id ?? ''),
        program_title: prog?.title ?? 'STHENOS Program',
        amount: prog?.price ?? 4500,
        currency: 'DZD',
        payment_method: (payload.payment_method as PaymentOrder['payment_method']) ?? 'ccp',
        status: 'pending',
        client_name: String(payload.client_name ?? state.user?.name ?? ''),
        client_email: String(payload.client_email ?? state.user?.email ?? ''),
        client_phone: String(payload.client_phone ?? ''),
        receipt_url: String(payload.receipt_url ?? ''),
        notes: String(payload.notes ?? ''),
        admin_notes: '',
        stripe_session_id: '',
        created_at: new Date().toISOString(),
      }
      state.orders.unshift(order)
      saveState(state)
      return { order } as T
    }
    return { orders: state.orders } as T
  }

  if ((pathname.startsWith('/me/orders/') || pathname.startsWith('/athlete/orders/')) && pathname.endsWith('/receipt') && method === 'PATCH') {
    const id = pathname.replace('/me/orders/', '').replace('/athlete/orders/', '').replace('/receipt', '')
    state.orders = state.orders.map((o) => (o.id === id ? { ...o, receipt_url: String(payload.receipt_url ?? o.receipt_url) } : o))
    saveState(state)
    return { ok: true } as T
  }

  if (pathname.startsWith('/me/orders/') || pathname.startsWith('/athlete/orders/')) {
    const id = pathname.replace('/me/orders/', '').replace('/athlete/orders/', '')
    const order = state.orders.find((o) => o.id === id)
    if (!order) throw new DemoApiError('Order not found.', 404)
    return { order } as T
  }

  if (pathname === '/me/notifications' || pathname === '/athlete/notifications') {
    return { notifications: state.notifications, unread: state.notifications.filter((n) => !n.read).length } as T
  }
  if ((pathname === '/me/notifications/read-all' || pathname.startsWith('/me/notifications/') || pathname.startsWith('/athlete/notifications/')) && method === 'POST') {
    if (pathname.endsWith('/read-all')) {
      state.notifications = state.notifications.map((n) => ({ ...n, read: 1 }))
    } else {
      const id = pathname.replace('/me/notifications/', '').replace('/athlete/notifications/', '').replace('/read', '')
      state.notifications = state.notifications.map((n) => (n.id === id ? { ...n, read: 1 } : n))
    }
    saveState(state)
    return { ok: true } as T
  }

  // ---------------------------- Coach Portal -------------------------------
  if (pathname === '/coach/profile' || pathname === '/coach/me') {
    const coach = activeCoachForUser(state)
    if (method === 'PUT' && coach) {
      const updated: CoachProfile = {
        ...coach,
        ...(payload as Partial<CoachProfile>),
        id: coach.id,
        slug: coach.slug,
      }
      state.coaches = state.coaches.map((c) => (c.id === coach.id ? updated : c))
      saveState(state)
      return { coach: updated } as T
    }
    return {
      coach,
      subscription: coach ? buildSubscriptionView(state, coach.id) : null,
    } as T
  }

  if (pathname === '/coach/apply' && method === 'POST') {
    const fullName = String(payload.full_name ?? 'New Coach').trim()
    const id = `coach-${Date.now()}`
    const created: CoachProfile = {
      id,
      slug: slugify(fullName) || id,
      full_name: fullName,
      email: String(payload.email ?? state.user?.email ?? ''),
      account_type: String(payload.account_type ?? 'Calisthenics coach'),
      social_media: (payload.social_media as CoachProfile['social_media']) ?? {},
      video_url: String(payload.video_url ?? ''),
      experience: String(payload.experience ?? ''),
      specialties: Array.isArray(payload.specialties) ? (payload.specialties as string[]) : [],
      bio: String(payload.bio ?? ''),
      image_url: String(payload.image_url || '/images/sthenos/coach_head_portrait.jpg'),
      city: String(payload.city ?? 'Algiers'),
      verified: 'pending',
      user_id: state.user?.id ?? null,
      rating: 5.0,
      review_count: 0,
      services: Array.isArray(payload.services) ? (payload.services as CoachProfile['services']) : [],
      hourly_rate: Number(payload.hourly_rate ?? 3500),
      created_at: new Date().toISOString(),
    }
    state.coaches.unshift(created)
    if (state.user) {
      state.user = { ...state.user, role: 'coach', coach_id: id, coach_status: 'pending' }
    }
    saveState(state)
    return { coach: created } as T
  }

  if (pathname === '/coach/plans') {
    const coach = activeCoachForUser(state) ?? state.coaches[0]
    const current = coach ? buildSubscriptionView(state, coach.id) : null
    const pending = coach ? state.subscriptions.find((s) => s.coach_id === coach.id && s.status === 'pending') ?? null : null
    const history = coach ? state.subscriptions.filter((s) => s.coach_id === coach.id) : []
    return {
      plans: coachPlans,
      current,
      pending,
      history,
      service_limit: current?.service_limit ?? 3,
      has_profile: Boolean(coach),
      founding: { used: state.subscriptions.filter((s) => s.founding === 1).length, limit: 20 },
    } as T
  }

  if (pathname === '/coach/subscriptions' && method === 'POST') {
    const coach = activeCoachForUser(state) ?? state.coaches[0]
    const planId = payload.plan_id === 'pro' ? 'pro' : 'coach'
    const period = payload.period === 'yearly' ? 'yearly' : 'monthly'
    const plan = coachPlans.find((p) => p.id === planId) ?? coachPlans[0]
    const sub: CoachSubscription = {
      id: `sub-${Date.now()}`,
      coach_id: coach.id,
      plan_id: planId,
      period,
      amount: period === 'yearly' ? plan.yearly_price : plan.monthly_price,
      currency: 'DZD',
      payment_method: payload.payment_method === 'baridimob' ? 'baridimob' : 'ccp',
      receipt_url: String(payload.receipt_url ?? ''),
      status: 'pending',
      started_at: '',
      expires_at: '',
      admin_notes: '',
      founding: 0,
      created_at: new Date().toISOString(),
    }
    state.subscriptions.unshift(sub)
    saveState(state)
    return { subscription: sub } as T
  }

  if (pathname === '/coach/stats') {
    const coach = activeCoachForUser(state) ?? state.coaches[0]
    const coachEnquiries = state.enquiries.filter((e) => e.coach_id === coach.id)
    const coachRevs = state.reviews.filter((r) => r.coach_id === coach.id)
    const current = buildSubscriptionView(state, coach.id)
    const pending = state.subscriptions.find((s) => s.coach_id === coach.id && s.status === 'pending') ?? null
    return {
      views: 1420,
      views_7d: 214,
      enquiries: {
        total: coachEnquiries.length,
        new: coachEnquiries.filter((e) => e.status === 'new').length,
      },
      reviews: {
        count: coachRevs.length,
        rating: coach.rating,
      },
      current,
      pending,
    } as T
  }

  if (pathname === '/coach/enquiries') {
    const coach = activeCoachForUser(state) ?? state.coaches[0]
    return { enquiries: state.enquiries.filter((e) => e.coach_id === coach.id) } as T
  }

  if (pathname.startsWith('/coach/enquiries/') && method === 'PATCH') {
    const id = pathname.replace('/coach/enquiries/', '')
    state.enquiries = state.enquiries.map((e) =>
      e.id === id ? { ...e, status: (payload.status as typeof e.status) ?? e.status } : e,
    )
    saveState(state)
    return { ok: true } as T
  }

  if (pathname === '/coach/reviews') {
    const coach = activeCoachForUser(state) ?? state.coaches[0]
    const list = state.reviews.filter((r) => r.coach_id === coach.id)
    return { reviews: list, rating: coach.rating, review_count: list.length } as T
  }

  // ------------------------------- Admin -----------------------------------
  if (pathname === '/admin/stats') {
    const paid = state.orders.filter((o) => o.status === 'paid')
    return {
      counts: {
        athletes: 148,
        programs: state.programs.length,
        exercises: state.exercises.length,
        articles: state.articles.length,
        events: state.events.length,
        posts: state.posts.length,
        enrollments: Object.keys(state.enrollments).length,
        coaches: state.coaches.filter((c) => c.verified === 'approved').length,
      },
      revenue: { total: paid.reduce((sum, o) => sum + o.amount, 0), n: paid.length },
      pending_orders: state.orders.filter((o) => o.status === 'pending').length,
      pending_coaches: state.coaches.filter((c) => c.verified === 'pending').length,
      recent_orders: state.orders.slice(0, 6),
      recent_users: Object.values(demoUsers).map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        created_at: u.created_at,
      })),
    } as T
  }

  if (pathname === '/admin/orders') {
    const status = qs.get('status') ?? ''
    const orders = status ? state.orders.filter((o) => o.status === status) : state.orders
    return { orders } as T
  }
  if (pathname.startsWith('/admin/orders/') && method === 'PATCH') {
    const id = pathname.replace('/admin/orders/', '')
    state.orders = state.orders.map((o) =>
      o.id === id
        ? {
            ...o,
            status: (payload.status as PaymentOrder['status']) ?? o.status,
            admin_notes: payload.admin_notes !== undefined ? String(payload.admin_notes) : o.admin_notes,
          }
        : o,
    )
    saveState(state)
    return { ok: true } as T
  }

  if (pathname === '/admin/programs') {
    if (method === 'POST') {
      const title = String(payload.title ?? 'New Program')
      const created: Program = {
        ...(payload as unknown as Program),
        id: `pr-${Date.now()}`,
        slug: slugify(title) || `program-${Date.now()}`,
        workout_blocks: Array.isArray(payload.workout_blocks) ? (payload.workout_blocks as Program['workout_blocks']) : [],
      }
      state.programs.unshift(created)
      saveState(state)
      return { program: created } as T
    }
    return {
      programs: state.programs.map((p) => ({
        ...p,
        total_sessions: flattenSessions(p).length,
      })),
    } as T
  }
  if (pathname.startsWith('/admin/programs/')) {
    const id = pathname.replace('/admin/programs/', '')
    if (method === 'PUT') {
      state.programs = state.programs.map((p) => (p.id === id ? { ...p, ...(payload as Partial<Program>) } : p))
      saveState(state)
      return { ok: true } as T
    }
    if (method === 'DELETE') {
      state.programs = state.programs.filter((p) => p.id !== id)
      saveState(state)
      return { ok: true } as T
    }
  }

  if (pathname === '/admin/exercises') {
    if (method === 'POST') {
      const name = String(payload.name ?? 'New Exercise')
      const created: Exercise = {
        ...(payload as unknown as Exercise),
        id: `ex-${Date.now()}`,
        slug: slugify(name) || `exercise-${Date.now()}`,
      }
      state.exercises.unshift(created)
      saveState(state)
      return { exercise: created } as T
    }
    return { exercises: state.exercises } as T
  }
  if (pathname.startsWith('/admin/exercises/')) {
    const id = pathname.replace('/admin/exercises/', '')
    if (method === 'PUT') {
      state.exercises = state.exercises.map((e) => (e.id === id ? { ...e, ...(payload as Partial<Exercise>) } : e))
      saveState(state)
      return { ok: true } as T
    }
    if (method === 'DELETE') {
      state.exercises = state.exercises.filter((e) => e.id !== id)
      saveState(state)
      return { ok: true } as T
    }
  }

  if (pathname === '/admin/events') {
    if (method === 'POST') {
      const title = String(payload.title ?? 'New Event')
      const created: EventItem = {
        ...(payload as unknown as EventItem),
        id: `ev-${Date.now()}`,
        slug: slugify(title) || `event-${Date.now()}`,
      }
      state.events.unshift(created)
      saveState(state)
      return { event: created } as T
    }
    return { events: state.events } as T
  }
  if (pathname.startsWith('/admin/events/')) {
    const id = pathname.replace('/admin/events/', '')
    if (method === 'PUT') {
      state.events = state.events.map((e) => (e.id === id ? { ...e, ...(payload as Partial<EventItem>) } : e))
      saveState(state)
      return { ok: true } as T
    }
    if (method === 'DELETE') {
      state.events = state.events.filter((e) => e.id !== id)
      saveState(state)
      return { ok: true } as T
    }
  }

  if (pathname === '/admin/articles') {
    if (method === 'POST') {
      const title = String(payload.title ?? 'New Article')
      const created = {
        ...(payload as Record<string, unknown>),
        id: `ar-${Date.now()}`,
        slug: slugify(title) || `article-${Date.now()}`,
        published_at: todayStr,
      } as (typeof state.articles)[number]
      state.articles.unshift(created)
      saveState(state)
      return { article: created } as T
    }
    return { articles: state.articles } as T
  }
  if (pathname.startsWith('/admin/articles/')) {
    const id = pathname.replace('/admin/articles/', '')
    if (method === 'PUT') {
      state.articles = state.articles.map((a) => (a.id === id ? { ...a, ...(payload as Partial<typeof a>) } : a))
      saveState(state)
      return { ok: true } as T
    }
    if (method === 'DELETE') {
      state.articles = state.articles.filter((a) => a.id !== id)
      saveState(state)
      return { ok: true } as T
    }
  }

  if (pathname === '/admin/coaches') return { coaches: state.coaches } as T
  if (pathname.startsWith('/admin/coaches/') && pathname.endsWith('/verify') && method === 'PATCH') {
    const id = pathname.replace('/admin/coaches/', '').replace('/verify', '')
    state.coaches = state.coaches.map((c) =>
      c.id === id ? { ...c, verified: (payload.status as CoachProfile['verified']) ?? c.verified } : c,
    )
    saveState(state)
    return { ok: true } as T
  }

  if (pathname === '/admin/community') return { posts: state.posts } as T
  if (pathname.startsWith('/admin/community/') && method === 'DELETE') {
    const id = pathname.replace('/admin/community/', '')
    state.posts = state.posts.filter((p) => p.id !== id)
    saveState(state)
    return { ok: true } as T
  }

  if (pathname === '/admin/subscriptions') {
    const rows = state.subscriptions.map((sub) => {
      const coach = state.coaches.find((c) => c.id === sub.coach_id)
      const plan = coachPlans.find((p) => p.id === sub.plan_id) ?? null
      const days = sub.status === 'active' ? daysUntil(sub.expires_at) || 180 : 0
      const expiring = sub.status === 'active' && days <= 7
      return {
        ...sub,
        plan,
        days_left: days,
        expiring,
        coach: coach
          ? { id: coach.id, name: coach.full_name, email: coach.email, slug: coach.slug, city: coach.city, verified: coach.verified }
          : null,
      }
    })
    return {
      subscriptions: rows,
      counts: {
        pending: rows.filter((r) => r.status === 'pending').length,
        active: rows.filter((r) => r.status === 'active' && !r.expiring).length,
        expiring: rows.filter((r) => r.expiring).length,
        expired: rows.filter((r) => r.status === 'expired').length,
        rejected: rows.filter((r) => r.status === 'rejected').length,
      },
      founding: { used: state.subscriptions.filter((s) => s.founding === 1).length, limit: 20 },
    } as T
  }

  if (pathname.startsWith('/admin/subscriptions/') && method === 'PATCH') {
    const id = pathname.replace('/admin/subscriptions/', '')
    const action = String(payload.action ?? '')
    state.subscriptions = state.subscriptions.map((sub) => {
      if (sub.id !== id) return sub
      if (action === 'approve') {
        const durationDays = sub.period === 'yearly' ? 365 : 30
        const exp = new Date(Date.now() + durationDays * 86_400_000).toISOString().slice(0, 10)
        return {
          ...sub,
          status: 'active',
          started_at: todayStr,
          expires_at: exp,
          founding: payload.founding ? 1 : sub.founding,
          admin_notes: String(payload.admin_notes ?? ''),
        }
      }
      if (action === 'reject') {
        return { ...sub, status: 'rejected', admin_notes: String(payload.admin_notes ?? '') }
      }
      if (action === 'extend') {
        const extra = Number(payload.days ?? 30) * 86_400_000
        const base = sub.expires_at ? new Date(sub.expires_at).getTime() : Date.now()
        return {
          ...sub,
          status: 'active',
          expires_at: new Date(base + extra).toISOString().slice(0, 10),
          admin_notes: String(payload.admin_notes ?? sub.admin_notes),
        }
      }
      return sub
    })
    saveState(state)
    return { ok: true } as T
  }

  if (pathname === '/admin/notifications') {
    if (method === 'POST') {
      const announcement: Announcement = {
        id: `ann-${Date.now()}`,
        kind: (payload.kind as Announcement['kind']) ?? 'offer',
        audience: (payload.audience as Announcement['audience']) ?? 'all',
        title: String(payload.title ?? ''),
        body: String(payload.body ?? ''),
        link: String(payload.link ?? ''),
        sent_by: state.user?.id ?? 'u-admin',
        recipients: 148,
        emails_sent: 0,
        emails_failed: 0,
        created_at: new Date().toISOString(),
      }
      state.announcements.unshift(announcement)
      state.notifications.unshift({
        id: `ntf-${Date.now()}`,
        user_id: state.user?.id ?? 'u-athlete',
        kind: announcement.kind,
        title: announcement.title,
        body: announcement.body,
        link: announcement.link || '/dashboard',
        read: 0,
        created_at: announcement.created_at,
      })
      saveState(state)
      return { recipients: 148, emails_sent: 0, email_configured: false } as T
    }
    return {
      announcements: state.announcements,
      emails: [],
      counts: { users: 148, verified: 121, sent: state.announcements.length, not_sent: 0 },
      email_configured: false,
    } as T
  }

  if (pathname === '/admin/settings') {
    if (method === 'PUT' || method === 'PATCH') {
      state.settings = { ...state.settings, ...payload } as typeof state.settings
      saveState(state)
    }
    return { settings: state.settings } as T
  }

  return {} as T
}
