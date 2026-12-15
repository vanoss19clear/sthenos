import { ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck, TrendingUp } from 'lucide-react'
import { Link } from 'react-router'
import type { Article, CoachProfile, EventItem, Program, Testimonial } from '../../shared/types'
import { ArticleCard, CoachCard, EventCard, ExerciseCard, ProgramCard } from '../components/cards'
import { Container, LinkButton, SectionHead } from '../components/ui'
import { Reveal } from '../components/motion'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'
import type { Exercise } from '../../shared/types'

type HomeData = {
  programs: Program[]
  articles: Article[]
  events: EventItem[]
  coaches: CoachProfile[]
  testimonials: Testimonial[]
  counts: { programs: number; exercises: number; coaches: number; events: number; athletes: number }
}

export function Home() {
  const { t, locale } = useI18n()
  const { data, loading } = useApi<HomeData>('/home')
  const exercises = useApi<{ exercises: Exercise[] }>('/exercises?difficulty=Beginner')
  useSeo({
    title: 'Structured calisthenics training',
    description:
      'STHENOS is a calisthenics training system from Sétif: structured programs, a deep exercise library, progress tracking and verified coaches. Prices in DZD.',
  })

  const counts = data?.counts
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-bone">
        <div className="pointer-events-none absolute inset-y-0 end-0 hidden w-[48%] lg:block" aria-hidden>
          <img src="/images/sthenos/hero.jpg" alt="" width={1248} height={832} fetchPriority="high" decoding="async" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/55 to-transparent rtl:bg-gradient-to-l" />
          <div className="absolute inset-0 bg-ink/10" />
        </div>
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden />
        <div className="absolute -end-24 -top-24 size-[420px] rounded-full border border-bone/10" aria-hidden />
        <div className="absolute -end-10 top-10 size-[260px] rounded-full border border-bone/10" aria-hidden />
        <Container className="relative flex flex-col justify-between gap-10 pb-8 pt-28 sm:pt-32 lg:min-h-[88svh] lg:gap-14">
          <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
            <div>
              <p className="label text-bone/50">{t('home.kicker')} · Sétif</p>
              <h1 className="font-display mt-6 whitespace-pre-line text-balance text-[clamp(44px,8.4vw,108px)] text-bone">
                {t('home.title')}
                {locale !== 'ar' ? <span className="text-ember">.</span> : null}
              </h1>
              <p className="mt-8 max-w-md text-pretty text-[15px] leading-relaxed text-bone/65 sm:text-[17px]">{t('home.intro')}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <LinkButton to="/programs" variant="paper" size="lg">
                  {t('home.browsePrograms')} <ArrowRight className="size-4 rtl:rotate-180" />
                </LinkButton>
                <LinkButton to="/exercises" variant="ghost" size="lg" className="border-bone/25 text-bone hover:bg-bone/10">
                  {t('home.openLibrary')}
                </LinkButton>
              </div>
            </div>
            <div className="hidden self-end lg:block">
              <div className="glass p-6">
                <p className="label text-bone/40">{t('home.movementIndex')}</p>
                <ul className="mt-4 divide-y divide-bone/10">

                  {[
                    { index: '01', label: t('home.planche'), detail: t('home.plancheDetail') },
                    { index: '02', label: t('home.frontLever'), detail: t('home.frontLeverDetail') },
                    { index: '03', label: t('home.handstand'), detail: t('home.handstandDetail') },
                  ].map((item) => (
                    <li key={item.label} className="flex items-baseline justify-between gap-4 py-3">
                      <span className="label text-bone/35 tabular-nums">{item.index}</span>
                      <span className="font-display flex-1 text-[24px] text-bone">{item.label}</span>
                      <span className="max-w-32 text-end text-[10px] uppercase tracking-[0.12em] text-bone/40">{item.detail}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/exercises?category=Statics" className="mt-4 inline-flex items-center gap-1 text-[12px] text-bone/70 hover:text-bone">
                  {t('home.allStatics')} <ArrowUpRight className="size-3 rtl:-scale-x-100" />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 border-t border-bone/15 pt-6 sm:grid-cols-4 lg:mt-16">
            {[
              { value: counts ? String(counts.programs) : '—', label: t('home.programs') },
              { value: counts ? String(counts.exercises) : '—', label: t('nav.exercises') },
              { value: counts ? String(counts.coaches) : '—', label: t('home.coaches') },
              { value: counts ? String(counts.athletes) : '—', label: t('home.athletes') },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-[32px] tabular-nums text-bone sm:text-[40px]">{stat.value}</p>
                <p className="label mt-1 text-bone/40">{stat.label}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured programs */}
      <Reveal>
      <section className="py-20 sm:py-28">
        <Container>
          <SectionHead
            eyebrow={t('home.programs')}
            title={t('home.featuredPrograms')}
            note={t('home.featuredProgramsNote')}
            action={
              <Link to="/programs" className="inline-flex items-center gap-1 text-[13px] font-medium hover:text-ember">
                {t('nav.programs')} <ArrowUpRight className="size-3.5" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {loading
              ? Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-96 animate-pulse border border-line bg-paper" />)
              : data?.programs.map((program, index) => <ProgramCard key={program.id} program={program} index={index} />)}
          </div>
        </Container>
      </section>
      </Reveal>

      <Reveal>
      {/* Library */}
      <section className="border-y border-line bg-midnight py-20 text-bone sm:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <div>
              <p className="label">{t('home.library')}</p>
              <h2 className="font-display mt-4 text-balance text-[clamp(36px,5vw,64px)]">{t('home.libraryTitle')}</h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-bone/60">{t('home.libraryNote')}</p>
              <div className="mt-8 flex flex-wrap gap-2">
                {['Push', 'Pull', 'Core', 'Statics', 'Handstand', 'Legs', 'Mobility'].map((category) => (
                  <Link key={category} to={`/exercises?category=${category}`} className="border border-bone/20 px-3 py-1.5 text-[12px] text-bone/70 hover:border-acid hover:text-acid">
                    {category}
                  </Link>
                ))}
              </div>
              <LinkButton to="/exercises" variant="outline" className="mt-8">
                {t('home.openLibrary')} <ArrowRight className="size-4 rtl:rotate-180" />
              </LinkButton>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {exercises.loading
                ? Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-36 animate-pulse border border-bone/15 bg-midnight-2" />)
                : exercises.data?.exercises.slice(0, 4).map((exercise, index) => <ExerciseCard key={exercise.id} exercise={exercise} index={index} />)}
            </div>
          </div>
        </Container>
      </section>
      </Reveal>

      {/* Method */}
      <section className="py-20 sm:py-28">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:gap-20">
            <div>
              <p className="label">Method</p>
              <h2 className="font-display mt-4 text-[clamp(34px,4.6vw,56px)]">{t('home.methodTitle')}</h2>
            </div>
            <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
              {[
                { icon: TrendingUp, title: t('home.methodMeasure'), body: t('home.methodMeasureBody') },
                { icon: CheckCircle2, title: t('home.methodProgress'), body: t('home.methodProgressBody') },
                { icon: ShieldCheck, title: t('home.methodVerify'), body: t('home.methodVerifyBody') },
              ].map((step, index) => (
                <div key={step.title} className="bg-paper p-6">
                  <div className="flex items-center justify-between">
                    <step.icon className="size-5 text-ember" />
                    <span className="label tabular-nums">0{index + 1}</span>
                  </div>
                  <h3 className="font-display mt-8 text-[24px]">{step.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-steel">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Coaches */}
      <section className="py-20 sm:py-28">
        <Container>
          <SectionHead
            eyebrow={t('home.coaches')}
            title={t('home.coachesTitle')}
            note={t('home.coachesNote')}
            action={
              <Link to="/coaches" className="inline-flex items-center gap-1 text-[13px] font-medium hover:text-ember">
                {t('nav.coaches')} <ArrowUpRight className="size-3.5" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data?.coaches.slice(0, 3).map((coach) => <CoachCard key={coach.id} coach={coach} />)}
          </div>
        </Container>
      </section>

      {/* Journal */}
      <section className="border-y border-line bg-paper py-20 sm:py-28">
        <Container>
          <SectionHead
            eyebrow={t('nav.blog')}
            title={t('home.fromJournal')}
            action={
              <Link to="/blog" className="inline-flex items-center gap-1 text-[13px] font-medium hover:text-ember">
                {t('nav.blog')} <ArrowUpRight className="size-3.5" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {data?.articles.slice(0, 3).map((article) => (
              <ArticleCard key={article.id} article={article} featured={false} />
            ))}
          </div>
        </Container>
      </section>

      {/* Events + testimonials */}
      <section className="py-20 sm:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
            <div className="min-w-0">
              <SectionHead eyebrow={t('nav.events')} title={t('home.upcoming')} />
              <div className="mt-6 space-y-3">
                {data?.events.map((event) => <EventCard key={event.id} event={event} compact />)}
                {data && data.events.length === 0 ? <p className="py-6 text-[14px] text-steel">No upcoming events. Check back soon.</p> : null}
              </div>
              <LinkButton to="/events" variant="outline" size="sm" className="mt-6">
                {t('nav.events')}
              </LinkButton>
            </div>
            <div>
              <p className="label">{t('home.whatAthletesSay')}</p>
              <div className="mt-4 border border-line bg-paper p-6 sm:p-8">
                {data?.testimonials.slice(0, 1).map((testimonial) => (
                  <div key={testimonial.id}>
                    <span className="font-display block text-[44px] leading-none text-ember">“</span>
                    <blockquote className="font-display mt-2 text-balance text-[clamp(22px,2.6vw,32px)] leading-[1.12]">{testimonial.content}</blockquote>
                    <p className="mt-6 text-[13px] font-medium">{testimonial.name}</p>
                    <p className="text-[12px] text-steel">{testimonial.role}</p>
                    <p className="label mt-2 text-ember">{testimonial.achievement}</p>
                  </div>
                ))}
                <div className="mt-8 grid grid-cols-3 gap-3 border-t border-line pt-6">
                  {(data?.testimonials.slice(1, 4) ?? []).map((testimonial) => (
                    <div key={testimonial.id}>
                      <p className="text-[12px] font-medium">{testimonial.name}</p>
                      <p className="mt-1 text-[11px] leading-snug text-steel">{testimonial.achievement}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="pb-8">
        <Container>
          <div className="relative overflow-hidden bg-ember px-6 py-14 text-white sm:px-12 sm:py-20">
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" aria-hidden />
            <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <div>
                <p className="label text-white/60">STHENOS</p>
                <h2 className="font-display mt-4 max-w-2xl text-balance text-[clamp(34px,5vw,58px)]">{t('home.ctaTitle')}</h2>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/80">{t('home.ctaBody')}</p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <LinkButton to="/signup" variant="paper" size="lg">
                  {t('nav.signup')}
                </LinkButton>
                <LinkButton to="/pricing" variant="ghost" size="lg" className="border-white/30 text-white hover:bg-white/10">
                  {t('nav.pricing')}
                </LinkButton>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
