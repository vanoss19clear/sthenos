// End-to-end flow check against the running dev server.
const BASE = process.env.BASE ?? 'http://localhost:3000'

type Jar = { cookie: string }
let passed = 0
let failed = 0

function check(name: string, condition: boolean, detail = '') {
  if (condition) {
    passed += 1
    console.log(`PASS  ${name}`)
  } else {
    failed += 1
    console.log(`FAIL  ${name} ${detail}`)
  }
}

async function req<T = any>(path: string, options: { method?: string; body?: unknown; jar?: Jar } = {}): Promise<{ status: number; data: T; jar?: Jar }> {
  const response = await fetch(`${BASE}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.jar?.cookie ? { Cookie: options.jar.cookie } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    redirect: 'manual',
  })
  const text = await response.text()
  let data: any = null
  try {
    data = JSON.parse(text)
  } catch {
    data = text
  }
  const setCookie = response.headers.get('set-cookie')
  return { status: response.status, data, jar: setCookie ? { cookie: setCookie.split(';')[0] } : undefined }
}

async function login(email: string, password: string) {
  const result = await req('/api/auth/login', { method: 'POST', body: { email, password } })
  return result.jar ?? { cookie: '' }
}

const stamp = Date.now().toString().slice(-6)
const athleteEmail = `flow${stamp}@sthenos.test`
const coachEmail = `coachflow${stamp}@sthenos.test`

const adminJar = await login('admin@sthenos.dz', 'SthenosAdmin2026')
check('admin login', Boolean(adminJar.cookie))

// 1. New visitor: browse programs, open a free program and start it.
const catalogue = await req('/api/programs?difficulty=Beginner')
check('program catalogue returns beginner programs', catalogue.status === 200 && catalogue.data.programs.length >= 3, String(catalogue.data.total))
const freeProgram = await req('/api/programs/first-pull-up')
check('free program is unlocked', freeProgram.data.unlocked === true && freeProgram.data.program.workout_blocks.length > 0)

const signup = await req('/api/auth/signup', { method: 'POST', body: { name: 'Flow Athlete', email: athleteEmail, password: 'FlowTest2026' } })
const athleteJar = signup.jar ?? { cookie: '' }
check('athlete signup creates session', signup.status === 201 && Boolean(athleteJar.cookie))
const dupSignup = await req('/api/auth/signup', { method: 'POST', body: { name: 'Flow Athlete', email: athleteEmail, password: 'FlowTest2026' } })
check('duplicate email rejected', dupSignup.status === 409)

const start = await req('/api/me/programs/pr-first-pull-up/start', { method: 'POST', jar: athleteJar })
check('start free program', start.status === 200)
const dashboard = await req('/api/me/dashboard', { jar: athleteJar })
check('dashboard shows next session', dashboard.data.next_session?.program_slug === 'first-pull-up')

// 2. Buy a premium program with a receipt.
const locked = await req('/api/programs/planche-roadmap', { jar: athleteJar })
check('premium program is locked before purchase', locked.data.unlocked === false && locked.data.program.locked_blocks > 0)
const receipt = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lVYq9wAAAABJRU5ErkJggg=='
const order = await req('/api/me/orders', {
  method: 'POST',
  jar: athleteJar,
  body: { program_id: 'pr-planche-roadmap', payment_method: 'ccp', client_name: 'Flow Athlete', client_email: athleteEmail, client_phone: '0550112233', receipt_url: receipt, notes: 'Flow test' },
})
check('premium order created pending', order.status === 201 && order.data.order.status === 'pending' && order.data.order.amount === 12000)
const orderId = order.data.order.id
const orderList = await req('/api/me/orders', { jar: athleteJar })
check('athlete sees order pending', orderList.data.orders[0].status === 'pending' && orderList.data.orders[0].receipt_url.startsWith('data:image/'))
const stillLocked = await req('/api/programs/planche-roadmap', { jar: athleteJar })
check('program locked while order pending', stillLocked.data.unlocked === false)
const forbidden = await req('/api/admin/orders', { jar: athleteJar })
check('athlete cannot open admin orders', forbidden.status === 403)

// 3. Admin verifies, program unlocks.
const verify = await req(`/api/admin/orders/${orderId}`, { method: 'PATCH', jar: adminJar, body: { status: 'paid', admin_notes: 'Receipt checked in flow test' } })
check('admin verifies order', verify.status === 200)
const unlocked = await req('/api/programs/planche-roadmap', { jar: athleteJar })
check('program unlocks after verification', unlocked.data.unlocked === true && unlocked.data.enrollment !== null)
const verifyAgain = await req(`/api/admin/orders/${orderId}`, { method: 'PATCH', jar: adminJar, body: { status: 'rejected' } })
check('admin can reject later', verifyAgain.status === 200)
await req(`/api/admin/orders/${orderId}`, { method: 'PATCH', jar: adminJar, body: { status: 'paid', admin_notes: 'Restored after flow check' } })

// 4. Two progress records and chart data.
for (const [index, values] of [
  { record_date: '2026-12-01', body_weight: '80.5', pullup_max: '6', dip_max: '14', planche_level: 'Tuck', front_lever_level: 'Tuck' },
  { record_date: '2026-12-12', body_weight: '79.8', pullup_max: '9', dip_max: '18', planche_level: 'Advanced Tuck', front_lever_level: 'Straddle' },
].entries()) {
  const created = await req('/api/me/progress', { method: 'POST', jar: athleteJar, body: { ...values, notes: `Flow record ${index + 1}` } })
  check(`progress record ${index + 1} saved`, created.status === 201)
}
const records = await req('/api/me/progress', { jar: athleteJar })
const pullups = records.data.records.map((record: any) => record.pullup_max)
check('two progress records with rising pull-ups', records.data.records.length === 2 && pullups[0] === 6 && pullups[1] === 9)

// 5. Filters.
const statics = await req('/api/exercises?category=Statics')
check('exercise category filter', statics.data.exercises.length >= 5 && statics.data.exercises.every((exercise: any) => exercise.category === 'Statics'), String(statics.data.total))
const searchPrograms = await req('/api/programs?q=planche')
check('program search finds planche', searchPrograms.data.programs.some((program: any) => program.title === 'Planche Roadmap'))
const searchExercises = await req('/api/exercises?q=lever')
check('exercise search finds lever movements', searchExercises.data.exercises.length >= 4)
const muscleFilter = await req('/api/exercises?muscle=Lats')
check('exercise muscle filter', muscleFilter.data.exercises.every((exercise: any) => exercise.target_muscles.includes('Lats')))

// 6. Coach applies, admin approves the badge.
const coachSignup = await req('/api/auth/signup', { method: 'POST', body: { name: 'Flow Coach', email: coachEmail, password: 'FlowCoach2026' } })
const coachJar = coachSignup.jar ?? { cookie: '' }
const applied = await req('/api/coach/apply', {
  method: 'POST',
  jar: coachJar,
  body: {
    full_name: 'Flow Coach',
    email: coachEmail,
    city: 'Oran',
    experience: '6 years coaching',
    bio: 'I coach beginners and intermediate athletes with a focus on handstands and mobility. I test every new client before writing a plan.',
    specialties: ['Handstand', 'Mobility'],
    hourly_rate: 3000,
    services: [{ name: 'Online coaching', price: 6000, duration: '4 weeks' }],
  },
})
check('coach application submitted', applied.status === 201 && applied.data.coach.verified === 'pending')
const coachList = await req('/api/admin/coaches', { jar: adminJar })
const flowCoach = coachList.data.coaches.find((coach: any) => coach.full_name === 'Flow Coach')
check('pending application visible to admin', Boolean(flowCoach))
const approve = await req(`/api/admin/coaches/${flowCoach.id}/verify`, { method: 'PATCH', jar: adminJar, body: { status: 'approved' } })
check('admin approves coach', approve.status === 200 && approve.data.coach.verified === 'approved')
const me = await req('/api/auth/me', { jar: coachJar })
check('approved coach role updated', me.data.user.role === 'coach' && me.data.user.coach_status === 'approved')
const publicCoach = await req(`/api/coaches/${flowCoach.slug}`)
check('approved coach visible publicly', publicCoach.status === 200)

// 7. Seed content present.
const [exercises, articles, events, coaches, testimonials] = await Promise.all([
  req('/api/exercises'),
  req('/api/articles'),
  req('/api/events'),
  req('/api/coaches'),
  req('/api/testimonials'),
])
check('at least 30 seeded exercises', exercises.data.exercises.length >= 30, String(exercises.data.total))
check('6 seeded articles', articles.data.articles.length === 6)
check('6 seeded events', events.data.events.length === 6)
check('seeded verified coaches present', coaches.data.coaches.length >= 3)
check('6 seeded testimonials', testimonials.data.testimonials.length === 6)
const article = await req('/api/articles/complete-guide-first-pull-up')
check('article body copy present', article.data.article.content.length > 2000)
const event = await req('/api/events/sthenos-street-workout-competition')
check('event detail returns seeded event', event.data.event.status === 'upcoming')

// 8. Coach marketplace: plans, payment, admin approval, placement and views.
const publicPlans = await req('/api/coach-plans')
check('public plans list monthly and yearly prices', publicPlans.status === 200 && publicPlans.data.plans.length === 2 && publicPlans.data.plans[0].monthly_price === 1500 && publicPlans.data.plans[1].yearly_price === 30000)
const anonymousPlans = await req('/api/coach/plans')
check('coach plans require a session', anonymousPlans.status === 401)
const coachPlans = await req('/api/coach/plans', { jar: coachJar })
check('new coach starts without a subscription and 3 services', coachPlans.data.current === null && coachPlans.data.service_limit === 3)
const subscribe = await req('/api/coach/subscriptions', {
  method: 'POST',
  jar: coachJar,
  body: { plan_id: 'pro', period: 'yearly', payment_method: 'ccp', receipt_url: receipt },
})
check('coach pays for Pro yearly with a receipt', subscribe.status === 201 && subscribe.data.subscription.status === 'pending' && subscribe.data.subscription.amount === 30000)
const duplicatePayment = await req('/api/coach/subscriptions', {
  method: 'POST',
  jar: coachJar,
  body: { plan_id: 'coach', period: 'monthly', payment_method: 'ccp', receipt_url: receipt },
})
check('second payment blocked while one is pending', duplicatePayment.status === 409)
const coachPlansPending = await req('/api/coach/plans', { jar: coachJar })
check('coach sees the pending payment', coachPlansPending.data.pending?.id === subscribe.data.subscription.id && coachPlansPending.data.pending.status === 'pending')
const forbiddenSubs = await req('/api/admin/subscriptions', { jar: coachJar })
check('coach cannot read the admin subscription list', forbiddenSubs.status === 403)
const adminSubs = await req('/api/admin/subscriptions', { jar: adminJar })
check('admin sees pending, active, expired and founding counts', adminSubs.data.counts.pending >= 2 && adminSubs.data.counts.active >= 1 && adminSubs.data.counts.expired >= 1 && adminSubs.data.founding.used >= 1)
const approveSub = await req(`/api/admin/subscriptions/${subscribe.data.subscription.id}`, { method: 'PATCH', jar: adminJar, body: { action: 'approve', admin_notes: 'Flow test approval.' } })
check('admin approves the coach payment and sets dates', approveSub.status === 200 && approveSub.data.status === 'active' && Boolean(approveSub.data.expires_at))
const flowPublic = await req(`/api/coaches/${flowCoach.slug}`)
check('approved Pro coach is live with a Pro badge', flowPublic.data.coach.subscription?.pro === true && flowPublic.data.coach.subscription?.is_active === true && flowPublic.data.coach.subscription?.service_limit === 6)
const ranked = await req('/api/coaches')
const ranks = ranked.data.coaches.map((coach: any) => (coach.subscription?.pro ? 0 : coach.subscription?.founding ? 1 : 2))
check('Pro coaches come first in the default order', ranks[0] === 0 && ranks.every((rank: number, index: number) => index === 0 || ranks[index - 1] <= rank))
const expiredCoach = ranked.data.coaches.find((coach: any) => coach.full_name === 'Lina Haddad')
check('expired coach keeps profile but loses Pro and founding badges', Boolean(expiredCoach) && expiredCoach.subscription === null)
const cheap = await req('/api/coaches?band=low')
check('price band filter keeps coaches under 3500 DZD', cheap.data.coaches.every((coach: any) => coach.hourly_rate < 3500) && cheap.data.coaches.length >= 1)
const ratingSort = await req('/api/coaches?sort=rating')
check('rating sort puts the highest rating first', ratingSort.data.coaches[0].rating >= ratingSort.data.coaches[1].rating)
const viewFirst = await req(`/api/coaches/${flowCoach.slug}/view`, { method: 'POST' })
const viewSecond = await req(`/api/coaches/${flowCoach.slug}/view`, { method: 'POST' })
check('profile visits are counted once per visitor per day', viewFirst.data.counted === true && viewSecond.data.counted === false)
const coachStats = await req('/api/coach/stats', { jar: coachJar })
check('coach stats show the real view count', coachStats.data.views === 1 && coachStats.data.current?.pro === true)
const extend = await req(`/api/admin/subscriptions/${subscribe.data.subscription.id}`, { method: 'PATCH', jar: adminJar, body: { action: 'extend', days: 30 } })
check('admin extends a membership by hand', extend.status === 200 && new Date(extend.data.expires_at) > new Date(approveSub.data.expires_at))

// Anonymous access to athlete data.
const anonymous = await req('/api/me/dashboard')
check('anonymous athlete data rejected', anonymous.status === 401)

const sitemap = await fetch(`${BASE}/sitemap.xml`)
const sitemapText = await sitemap.text()
check('sitemap includes programs and exercises', sitemapText.includes('/programs/first-pull-up') && sitemapText.includes('/exercises/pull-up'))

console.log(`\n${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
