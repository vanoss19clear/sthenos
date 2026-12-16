import { ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck, TrendingUp } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Suspense, lazy, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { LiquidGlass } from '@/components/ui/liquid-glass'
import type { Article, CoachWithSubscription, EventItem, Exercise, ProgramSummary, Testimonial } from '../../shared/types'
import { ArticleCard, CoachCard, EventCard, ExerciseCard, ProgramCard } from '../components/cards'
import { ParallaxMedia, Reveal, StaggerGroup, StaggerItem } from '../components/motion'
import { Container, CoverImage, LinkButton, SectionHead } from '../components/ui'
import { useApi } from '../lib/useApi'
import { contentName } from '../lib/content-i18n'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

const LiquidGlassDemo = lazy(() => import('@/components/liquid-glass-demo'))

type HomePayload = {
  programs: ProgramSummary[]
  coaches: CoachWithSubscription[]
  articles: Article[]
  events: EventItem[]
  testimonials: Testimonial[]
  counts: { programs: number; exercises: number; coaches: number; athletes: number }
}

const HERO_IMG = '/images/sthenos/hero_calisthenics_athlete.jpg'
const PLANCHE_IMG = '/images/sthenos/program_planche_rings.jpg'
const ARENA_IMG = '/images/sthenos/event_streetlifting_arena.jpg'

export function Home() {
  const { t, fmt, locale } = useI18n()
  const reduceMotion = useReducedMotion()
  const { data, loading } = useApi<HomePayload>('/home')
  const exercises = useApi<{ exercises: Exercise[] }>('/exercises')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useSeo({
    title: 'Calisthenics training, structured',
    description:
      'STHENOS: structured calisthenics programs, exercise library, progress tracking and verified coaches. Built in Sétif, Algeria.',
    path: '/',
  })

  const leadProgram = data?.programs[0]
  const secondaryPrograms = data?.programs.slice(1, 4) ?? []

  return (
    <>
      {/* 1. CINEMATIC HERO */}
      <section className="relative overflow-hidden bg-midnight pt-14 text-bone sm:pt-16">
        <div className="relative min-h-[min(86svh,820px)] overflow-hidden">
          <ParallaxMedia offset={26} className="absolute inset-0">
            <img
              src={HERO_IMG}
              alt="STHENOS calisthenics athlete chalking hands beside gymnastic rings"
              width={1600}
              height={1067}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              className="size-full object-cover object-center opacity-85"
            />
          </ParallaxMedia>
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b0b0a]/95 via-[#0b0b0a]/70 to-[#0b0b0a]/30 rtl:bg-gradient-to-l"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0b0a] via-transparent to-[#0b0b0a]/40"
            aria-hidden
          />
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-35" aria-hidden />

          <Container className="relative flex min-h-[min(86svh,820px)] flex-col justify-between py-12 sm:py-16 lg:py-20">
            <div className="grid items-end gap-10 lg:grid-cols-[1.3fr_0.9fr] lg:gap-14">
              {/* Left: Editorial Hero Statement */}
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="label text-bone/65">{t('home.eyebrow')}</p>
                <h1 className="font-display mt-5 max-w-4xl whitespace-pre-line text-balance text-[clamp(48px,7.4vw,108px)] leading-[0.88] tracking-[-0.025em] text-bone">
                  {t('home.heroTitle')}
                </h1>
                <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-bone/75 sm:text-[17px]">
                  {t('home.heroBody')}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <LinkButton to="/programs" variant="ember" size="lg">
                    {t('home.heroPrimary')} <ArrowRight className="size-4 rtl:rotate-180" />
                  </LinkButton>
                  <LinkButton to="/exercises" variant="glass" size="lg">
                    {t('home.heroSecondary')}
                  </LinkButton>
                </div>
              </motion.div>

              {/* Right: Strategic Liquid Glass Movement Index Lens (desktop) / Crisp Obsidian Card (mobile) */}
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="lg:justify-self-end lg:w-full lg:max-w-md"
              >
                {(() => {
                  const indexCardContent = (
                    <>
                      <div className="flex items-center justify-between border-b border-white/15 pb-3">
                        <p className="label text-bone/65">{t('home.movementIndex')}</p>
                        <span className="font-mono text-[11px] text-ember">01 — 03</span>
                      </div>
                      <ul className="mt-2 divide-y divide-white/12">
                        {[
                          { num: '01', name: 'Planche', meta: 'Straight-arm · Advanced', to: '/exercises?category=Statics' },
                          { num: '02', name: 'Front Lever', meta: 'Straight-arm · Intermediate', to: '/exercises?category=Statics' },
                          { num: '03', name: 'Handstand', meta: 'Equilibrium · All levels', to: '/exercises?category=Handstand' },
                        ].map((row) => (
                          <li key={row.num}>
                            <Link
                              to={row.to}
                              className="group flex min-h-[44px] items-center justify-between gap-4 py-3.5 transition-colors hover:text-ember"
                            >
                              <div className="flex items-baseline gap-3">
                                <span className="font-mono text-[11px] tabular-nums text-bone/45">{row.num}</span>
                                <span className="font-display text-[26px] leading-none text-bone group-hover:text-ember">
                                  {row.name}
                                </span>
                              </div>
                              <span className="text-[11.5px] text-bone/60">{row.meta}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link
                        to="/exercises?category=Statics"
                        className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[12.5px] font-medium text-bone/85 hover:text-ember md:min-h-0"
                      >
                        {t('home.allStatics')} <ArrowUpRight className="size-3.5" />
                      </Link>
                    </>
                  )
                  return isMobile ? (
                    <div className="rounded-[22px] border border-white/20 bg-[#0e0e0c]/92 p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.28)]">
                      {indexCardContent}
                    </div>
                  ) : (
                    <LiquidGlass
                      radius={22}
                      scale={36}
                      aberration={5}
                      bevelDepth={14}
                      frost={0.5}
                      tint={0.12}
                      style={{ backgroundColor: 'rgba(14, 14, 12, 0.68)' }}
                      className="border border-white/20 p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.28)]"
                    >
                      {indexCardContent}
                    </LiquidGlass>
                  )
                })()}
              </motion.div>
            </div>

            {/* Proof Metrics Strip below Hero Split */}
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/15 pt-7 sm:grid-cols-4">
              {[
                { label: t('nav.programs'), value: data ? fmt(data.counts.programs) : '—' },
                { label: t('nav.exercises'), value: data ? fmt(data.counts.exercises) : '—' },
                { label: t('nav.coaches'), value: data ? fmt(data.counts.coaches) : '—' },
                { label: t('home.athletes'), value: data ? fmt(data.counts.athletes) : '—' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-[clamp(30px,3.6vw,46px)] tabular-nums leading-none text-bone">
                    {stat.value}
                  </p>
                  <p className="label mt-1.5 text-bone/55">{stat.label}</p>
                </div>
              ))}
            </div>
          </Container>
        </div>
      </section>

      {/* 2. EDITORIAL PROGRAMS BENTO SHOWCASE */}
      <Reveal>
        <section className="py-20 sm:py-28">
          <Container>
            <SectionHead
              eyebrow={t('nav.programs')}
              title={t('home.featuredPrograms')}
              note={t('home.featuredProgramsNote')}
              action={
                <LinkButton to="/programs" variant="outline" size="sm">
                  {t('nav.programs')} <ArrowUpRight className="size-3.5" />
                </LinkButton>
              }
            />

            {loading ? (
              <div className="mt-10 grid gap-5 lg:grid-cols-2">
                <div className="h-96 animate-pulse rounded-xl border border-line bg-paper" />
                <div className="h-96 animate-pulse rounded-xl border border-line bg-paper" />
              </div>
            ) : (
              <div className="mt-10 space-y-6">
                {/* Lead Flagship Program Split */}
                {leadProgram ? (
                  <Link
                    to={`/programs/${leadProgram.slug}`}
                    className="card-hover group grid overflow-hidden rounded-2xl border border-line bg-paper lg:grid-cols-[1.25fr_1fr]"
                  >
                    <CoverImage
                      src={leadProgram.image_url || PLANCHE_IMG}
                      alt={contentName('program', leadProgram, locale)}
                      seed={leadProgram.slug}
                      label={leadProgram.category}
                      index="01"
                      className="aspect-[16/10] w-full lg:aspect-auto lg:h-full"
                    />
                    <div className="flex flex-col justify-between p-6 sm:p-10">
                      <div>
                        <p className="label text-ember">
                          01 · {leadProgram.category} · {leadProgram.duration}
                        </p>
                        <h3 className="font-display mt-4 text-balance text-[clamp(34px,4vw,54px)] leading-[0.94] text-ink transition-colors group-hover:text-ember">
                          {contentName('program', leadProgram, locale)}
                        </h3>
                        <p className="mt-4 text-[15px] leading-relaxed text-steel">
                          {leadProgram.description}
                        </p>
                      </div>
                      <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
                        <span className="text-[13px] font-medium text-steel">
                          {leadProgram.difficulty} · {leadProgram.total_sessions ?? leadProgram.workout_blocks.length} {t('common.sessions')}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-ink group-hover:text-ember">
                          {t('common.viewProgram')} <ArrowRight className="size-4 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ) : null}

                {/* Secondary 3-track Bento Grid */}
                <StaggerGroup className="grid gap-5 md:grid-cols-3">
                  {secondaryPrograms.map((program, index) => (
                    <StaggerItem key={program.id}>
                      <ProgramCard program={program} index={index + 1} />
                    </StaggerItem>
                  ))}
                </StaggerGroup>
              </div>
            )}
          </Container>
        </section>
      </Reveal>

      {/* 3. DARK CINEMATIC EXERCISE LIBRARY */}
      <Reveal>
        <section className="border-y border-midnight-line bg-midnight py-20 text-bone sm:py-28">
          <Container>
            <div className="grid gap-12 lg:grid-cols-[0.95fr_1.15fr] lg:gap-16">
              <div className="flex flex-col justify-between">
                <div>
                  <p className="label text-bone/55">{t('home.library')}</p>
                  <h2 className="font-display mt-4 text-balance text-[clamp(38px,5vw,68px)] leading-[0.92]">
                    {t('home.libraryTitle')}
                  </h2>
                  <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-bone/70">
                    {t('home.libraryNote')}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-2">
                    {['Push', 'Pull', 'Core', 'Statics', 'Handstand', 'Legs', 'Mobility'].map((category) => (
                      <Link
                        key={category}
                        to={`/exercises?category=${category}`}
                        className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[12px] font-medium text-bone/80 transition-colors hover:border-ember hover:bg-ember/15 hover:text-bone md:min-h-0 md:px-3.5"
                      >
                        {category}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-10">
                  <LinkButton
                    to="/exercises"
                    variant="paper"
                    size="lg"
                  >
                    {t('home.openLibrary')} <ArrowRight className="size-4 rtl:rotate-180" />
                  </LinkButton>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {exercises.loading
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <div key={index} className="h-44 animate-pulse rounded-xl border border-midnight-line bg-midnight-2" />
                    ))
                  : exercises.data?.exercises
                      .slice(0, 4)
                      .map((exercise, index) => (
                        <ExerciseCard key={exercise.id} exercise={exercise} index={index} dark />
                      ))}
              </div>
            </div>
          </Container>
        </section>
      </Reveal>

      {/* 4. EDITORIAL METHOD & TRAINING ARCHITECTURE */}
      <Reveal>
        <section className="py-20 sm:py-28">
          <Container>
            <div className="grid gap-12 lg:grid-cols-[0.85fr_1.4fr] lg:items-start lg:gap-16">
              <div>
                <p className="label">01 — 03 · Method</p>
                <h2 className="font-display mt-4 text-balance text-[clamp(36px,4.6vw,60px)] leading-[0.94]">
                  {t('home.methodTitle')}
                </h2>
                <div className="mt-8 overflow-hidden rounded-2xl border border-line">
                  <img
                    src={PLANCHE_IMG}
                    alt="Straight-arm planche technique on wooden parallettes"
                    width={1200}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>

              <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
                {[
                  { icon: TrendingUp, title: t('home.methodMeasure'), body: t('home.methodMeasureBody') },
                  { icon: CheckCircle2, title: t('home.methodProgress'), body: t('home.methodProgressBody') },
                  { icon: ShieldCheck, title: t('home.methodVerify'), body: t('home.methodVerifyBody') },
                ].map((step, index) => (
                  <div key={step.title} className="flex flex-col justify-between bg-paper p-6 sm:p-7">
                    <div className="flex items-center justify-between">
                      <step.icon className="size-5 text-ember" />
                      <span className="font-mono text-[11px] tabular-nums text-steel">0{index + 1}.</span>
                    </div>
                    <div className="mt-10">
                      <h3 className="font-display text-[28px] leading-none">{step.title}</h3>
                      <p className="mt-3 text-[13.5px] leading-relaxed text-steel">{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </section>
      </Reveal>

      {/* 5. COACHES */}
      <Reveal>
        <section className="border-t border-line bg-paper py-20 sm:py-28">
          <Container>
            <SectionHead
              eyebrow={t('home.coaches')}
              title={t('home.coachesTitle')}
              note={t('home.coachesNote')}
              action={
                <LinkButton to="/coaches" variant="outline" size="sm">
                  {t('nav.coaches')} <ArrowUpRight className="size-3.5" />
                </LinkButton>
              }
            />
            <StaggerGroup className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data?.coaches.slice(0, 3).map((coach) => (
                <StaggerItem key={coach.id}>
                  <CoachCard coach={coach} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </Container>
        </section>
      </Reveal>

      {/* 6. EVENTS ARENA + ATHLETE PROOF */}
      <Reveal>
        <section className="border-y border-line bg-bone py-20 sm:py-28">
          <Container>
            <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
              <div className="min-w-0">
                <SectionHead
                  eyebrow={t('nav.events')}
                  title={t('home.upcoming')}
                  action={
                    <Link to="/events" className="inline-flex items-center gap-1 text-[13px] font-medium hover:text-ember">
                      {t('nav.events')} <ArrowUpRight className="size-3.5" />
                    </Link>
                  }
                />
                <div className="mt-6 overflow-hidden rounded-2xl border border-line">
                  <img
                    src={ARENA_IMG}
                    alt="STHENOS Streetlifting and Calisthenics competition arena"
                    width={1600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
                <div className="mt-5 space-y-3">
                  {data?.events.map((event) => (
                    <EventCard key={event.id} event={event} compact />
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <p className="label">{t('home.whatAthletesSay')}</p>
                  <div className="mt-4 rounded-2xl border border-line bg-paper p-7 sm:p-9">
                    {data?.testimonials.slice(0, 1).map((testimonial) => (
                      <div key={testimonial.id}>
                        <span className="font-display block text-[48px] leading-none text-ember">“</span>
                        <blockquote className="font-display mt-2 text-balance text-[clamp(24px,2.8vw,34px)] leading-[1.08] text-ink">
                          {testimonial.content}
                        </blockquote>
                        <div className="mt-6 border-t border-line pt-4">
                          <p className="text-[13.5px] font-semibold text-ink">{testimonial.name}</p>
                          <p className="text-[12.5px] text-steel">
                            {testimonial.role} · <span className="text-ember">{testimonial.achievement}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                    <div className="mt-7 grid grid-cols-3 gap-4 border-t border-line pt-6">
                      {(data?.testimonials.slice(1, 4) ?? []).map((testimonial) => (
                        <div key={testimonial.id}>
                          <p className="text-[12.5px] font-semibold text-ink">{testimonial.name}</p>
                          <p className="mt-1 text-[11.5px] leading-snug text-steel">{testimonial.achievement}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Journal Preview Strip */}
                <div className="mt-8 rounded-2xl border border-line bg-paper p-6">
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <p className="label">{t('home.fromJournal')}</p>
                    <Link to="/blog" className="text-[12px] font-medium text-ember hover:underline">
                      {t('nav.blog')} →
                    </Link>
                  </div>
                  <div className="mt-3 divide-y divide-line">
                    {data?.articles.slice(0, 2).map((article) => (
                      <Link
                        key={article.id}
                        to={`/blog/${article.slug}`}
                        className="group flex items-baseline justify-between gap-4 py-3"
                      >
                        <span className="font-display text-[20px] leading-tight text-ink group-hover:text-ember">
                          {article.title}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-steel tabular-nums">
                          {article.read_time}m
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>
      </Reveal>

      {/* 7. INTERACTIVE LIQUID GLASS OPTICS LAB */}
      <Reveal>
        <section className="py-16 sm:py-24">
          <Container>
            <div className="grid items-center gap-8 lg:grid-cols-[0.85fr_1.35fr] lg:gap-12">
              <div>
                <p className="label text-ember">Tactile Interface · Optics</p>
                <h2 className="font-display mt-3 text-balance text-[clamp(32px,4vw,50px)] leading-[0.95]">
                  Refractive glass, built for focus.
                </h2>
                <p className="mt-4 text-[14.5px] leading-relaxed text-steel">
                  Drag the refractive lens across the studio frame. STHENOS pairs physical Snell&apos;s-law refraction on mobile touch pills and glass menus with disciplined solid typography across every training surface.
                </p>
              </div>
              <Suspense fallback={<div className="h-[32rem] w-full animate-pulse rounded-2xl bg-neutral-900" aria-hidden />}>
                <LiquidGlassDemo shape="pill" scale={isMobile ? 0 : 48} aberration={isMobile ? 0 : 12} bevelDepth={34} frost={isMobile ? 0 : 0.4} tint={0.12} />
              </Suspense>
            </div>
          </Container>
        </section>
      </Reveal>

      {/* 8. EDITORIAL JOURNAL GRID */}
      <Reveal>
        <section className="border-t border-line bg-paper py-20 sm:py-24">
          <Container>
            <SectionHead
              eyebrow={t('nav.blog')}
              title={t('home.fromJournal')}
              action={
                <LinkButton to="/blog" variant="outline" size="sm">
                  {t('nav.blog')} <ArrowUpRight className="size-3.5" />
                </LinkButton>
              }
            />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {data?.articles.slice(0, 3).map((article) => (
                <ArticleCard key={article.id} article={article} featured={false} />
              ))}
            </div>
          </Container>
        </section>
      </Reveal>

      {/* 9. EMBER CTA BAND */}
      <section className="pt-12 pb-6">
        <Container>
          <div className="relative overflow-hidden rounded-2xl bg-ember px-7 py-14 text-white sm:px-14 sm:py-20">
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" aria-hidden />
            <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <div>
                <p className="label text-white/75">STHENOS</p>
                <h2 className="font-display mt-4 max-w-2xl text-balance text-[clamp(36px,5.2vw,64px)] leading-[0.92]">
                  {t('home.ctaTitle')}
                </h2>
                <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-white/85">
                  {t('home.ctaBody')}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <LinkButton to="/signup" variant="paper" size="lg">
                  {t('nav.signup')}
                </LinkButton>
                <LinkButton to="/pricing" variant="glass" size="lg">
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
