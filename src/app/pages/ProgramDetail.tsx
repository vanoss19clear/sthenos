import { ArrowLeft, ArrowRight, Check, Lock, Play, Users } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { Exercise, Program } from '../../shared/types'
import { Badge, Button, Container, CoverImage, DifficultyBadge, ErrorPanel, RouteSkeleton, Stars } from '../components/ui'
import { MobileProgramDetail } from '../components/mobile/MobileProgramDetail'
import { api, formatDzd } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useApi } from '../lib/useApi'
import { contentCategory, contentName } from '../lib/content-i18n'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

type Detail = {
  program: Program & { total_sessions: number; locked_blocks: number }
  unlocked: boolean
  enrollment: { id: string; completed_sessions: number; started_at: string } | null
}

export function ProgramDetail() {
  const { slug = '' } = useParams()
  const { t, locale } = useI18n()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApi<Detail>(`/programs/${slug}`)
  const exerciseData = useApi<{ exercises: Exercise[] }>('/exercises')
  const [starting, setStarting] = useState(false)
  const [startingMobile, setStartingMobile] = useState(false)
  const [startError, setStartError] = useState('')

  useSeo({
    title: data?.program ? contentName('program', data.program, locale) : 'Program',
    description: data?.program.subtitle ?? 'A structured calisthenics program from STHENOS.',
    image: data?.program.image_url,
    path: `/programs/${slug}`,
  })

  if (loading) {
    return <RouteSkeleton />
  }
  if (error || !data) {
    return (
      <Container className="pt-28">
        <ErrorPanel message={error?.message ?? 'Program not found.'} onRetry={reload} retryLabel={t('common.retry')} />
      </Container>
    )
  }

  const { program, unlocked, enrollment } = data
  const slugByName = new Map((exerciseData.data?.exercises ?? []).map((exercise) => [exercise.name.toLowerCase(), exercise.slug]))
  const exerciseSlug = (name: string) => slugByName.get(name.toLowerCase())

  const startMobile = async () => {
    if (!user) {
      navigate(`/signup?next=${encodeURIComponent(`/programs/${program.slug}`)}`)
      return
    }
    setStartingMobile(true)
    setStartError('')
    try {
      await api(`/me/programs/${program.id}/start`, { method: 'POST' })
      navigate('/workout')
    } catch (cause) {
      setStartError(cause instanceof Error ? cause.message : 'Could not start the program.')
    } finally {
      setStartingMobile(false)
    }
  }

  const start = async () => {
    if (!user) {
      navigate(`/signup?next=${encodeURIComponent(`/programs/${program.slug}`)}`)
      return
    }
    setStarting(true)
    setStartError('')
    try {
      await api(`/me/programs/${program.id}/start`, { method: 'POST' })
      navigate('/today')
    } catch (cause) {
      setStartError(cause instanceof Error ? cause.message : 'Could not start the program.')
    } finally {
      setStarting(false)
    }
  }

  return (
    <>
      <MobileProgramDetail program={program} unlocked={unlocked} enrollment={enrollment} onStart={() => void startMobile()} starting={startingMobile} />
      <div className="hidden md:block">
      <div className="border-b border-line bg-midnight pb-10 pt-24 text-bone sm:pb-14 sm:pt-32">
        <Container>
                        <Link to="/programs" className="inline-flex items-center gap-1 text-[12px] text-bone/60 hover:text-bone">
            <ArrowLeft className="size-3.5 rtl:rotate-180" /> {t('nav.programs')}
          </Link>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <DifficultyBadge level={program.difficulty} />
                <Badge tone={program.premium ? 'premium' : 'free'}>{program.premium ? t('common.premium') : t('common.free')}</Badge>
                <span className="label">{program.category}</span>
              </div>
              <h1 className="font-display mt-5 text-balance text-[clamp(38px,6vw,72px)]">{contentName('program', program, locale)}</h1>
              <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-steel">{program.subtitle}</p>
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
                <div>
                  <dt className="label">{t('common.duration')}</dt>
                  <dd className="mt-1 text-[15px]">{program.duration}</dd>
                </div>
                <div>
                  <dt className="label">{t('common.sessions')}</dt>
                  <dd className="mt-1 text-[15px]">{program.total_sessions}</dd>
                </div>
                <div>
                  <dt className="label">{t('common.blocks')}</dt>
                  <dd className="mt-1 text-[15px]">{program.workout_blocks.length + program.locked_blocks}</dd>
                </div>
                <div>
                  <dt className="label">{t('common.level')}</dt>
                  <dd className="mt-1 text-[15px]">{program.difficulty}</dd>
                </div>
              </dl>
            </div>
            <div className="lg:pt-2">
              <CoverImage src={program.image_url} alt={contentName('program', program, locale)} seed={program.slug} label={contentCategory(program.category, locale)} className="aspect-[4/3] w-full rounded-2xl border border-white/10" />
              <div className="mt-4 rounded-2xl border border-line bg-bone p-6 text-ink">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="label">{program.premium ? t('common.price') : t('program.access')}</p>
                    <p className="font-display mt-1 text-[34px] tabular-nums">{program.premium ? formatDzd(program.price, locale) : t('common.free')}</p>
                  </div>
                  {program.premium ? <p className="max-w-28 text-end text-[11px] leading-snug text-steel">{t('program.lifetime')}</p> : null}
                </div>
                <div className="mt-4 space-y-2">
                  {enrollment ? (
                    <Link to="/today" className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-[14px] font-medium text-bone transition-colors hover:bg-ember">
                      {t('common.continueProgram')} <ArrowRight className="size-4 rtl:rotate-180" />
                    </Link>
                  ) : !unlocked ? (
                    <Link to={`/programs/${program.slug}/checkout`} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ember text-[14px] font-medium text-white transition-colors duration-[var(--dur-2)] hover:bg-ember-2">
                      {t('common.buy')} <ArrowRight className="size-4 rtl:rotate-180" />
                    </Link>
                  ) : (
                    <Button onClick={() => void start()} loading={starting} size="lg" className="w-full">
                      {t('common.startProgram')}
                    </Button>
                  )}
                  {program.video_url ? (
                    <a href={program.video_url} target="_blank" rel="noreferrer" className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-line-2 text-[13px] transition-colors hover:border-ink">
                      <Play className="size-3.5" /> {t('program.sample')}
                    </a>
                  ) : null}
                </div>
                {startError ? <p className="mt-3 text-[12px] text-ember">{startError}</p> : null}
                {!user && !enrollment ? <p className="mt-3 text-[11px] leading-snug text-steel">{t('programDetail.guestNote')}</p> : null}
                {enrollment ? <p className="mt-3 text-[12px] text-moss">{t('programDetail.started')}</p> : null}
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_0.9fr] lg:gap-16">
          <div>
            <h2 className="font-display text-[30px] sm:text-[36px]">{t('programDetail.about')}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-steel">{program.description}</p>

            <div className="mt-12">
              <div className="flex items-end justify-between border-b border-line pb-4">
                <h2 className="font-display text-[30px] sm:text-[36px]">{t('programDetail.structure')}</h2>
                <span className="label">{program.duration}</span>
              </div>
              <div className="mt-6 space-y-6">
                {program.workout_blocks.map((block) => (
                  <section key={block.title} className="overflow-hidden rounded-2xl border border-line bg-paper">
                    <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line p-5">
                      <div>
                        <p className="label">{block.weeks}</p>
                        <h3 className="font-display mt-1 text-[24px]">{block.title}</h3>
                      </div>
                      <span className="text-[12px] text-steel">{block.focus}</span>
                    </header>
                    <div className="divide-y divide-line">
                      {block.sessions.map((session) => (
                        <div key={session.title} className="p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="grid size-6 place-items-center rounded-full bg-ink text-[10px] font-semibold text-bone">{session.day.replace('Day ', '')}</span>
                              <h4 className="text-[15px] font-medium">{session.title}</h4>
                            </div>
                            <span className="text-[11px] uppercase tracking-[0.1em] text-steel">{session.focus}</span>
                          </div>
                          <ul className="mt-3 divide-y divide-line/70 border-t border-line/70">
                            {session.items.map((item) => {
                              const target = exerciseSlug(item.exercise)
                              return (
                                <li key={item.exercise + item.reps} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 py-2.5 text-[13px]">
                                  <div>
                                    {target ? (
                                      <Link to={`/exercises/${target}`} className="font-medium hover:text-ember">
                                        {contentName('exercise', { name: item.exercise }, locale)}
                                      </Link>
                                    ) : (
                                      <span className="font-medium">{contentName('exercise', { name: item.exercise }, locale)}</span>
                                    )}
                                    {item.notes ? <p className="mt-0.5 text-[11px] text-steel">{item.notes}</p> : null}
                                  </div>
                                  <div className="text-end tabular-nums text-steel">
                                    {item.sets} × {item.reps}
                                    {item.rest && item.rest !== '—' ? <span className="ms-2 text-faint">rest {item.rest}</span> : null}
                                  </div>
                                </li>
                              )
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
                {program.locked_blocks > 0 ? (
                  <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-line-2 bg-bone-2/60 p-6">
                    <span className="inline-flex items-center gap-2 text-[13px] font-medium">
                      <Lock className="size-4" /> {program.locked_blocks} {t('program.lockedBlocks')}
                    </span>
                    <p className="max-w-md text-[13px] text-steel">{t('programDetail.blocked')}</p>
                    <Link to={`/programs/${program.slug}/checkout`} className="text-[13px] font-medium text-ember hover:underline">
                      {t('common.unlock')} — {formatDzd(program.price, locale)}
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-line bg-paper p-5">
              <p className="label">{t('common.equipment')}</p>
              <ul className="mt-3 space-y-2">
                {program.equipment.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px]">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-ember" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-paper p-5">
              <p className="label">{t('common.prerequisites')}</p>
              <ul className="mt-3 space-y-2">
                {program.prerequisites.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px]">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-ember" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-paper p-5">
              <p className="label">Focus tags</p>
              <p className="mt-2.5 text-[13px] text-steel">{program.tags.join(' · ')}</p>
            </div>
            <div className="rounded-2xl bg-ink p-6 text-bone">
              <div className="flex items-center gap-2">
                <Users className="size-4 text-ember" />
                <p className="label text-bone/50">{t('program.support')}</p>
              </div>
              <p className="mt-3 text-[14px] leading-relaxed text-bone/75">{t('program.supportBody')}</p>
              <Link to="/coaches" className="mt-4 inline-flex items-center gap-1 text-[13px] text-bone hover:text-ember">
                {t('nav.coaches')} <ArrowRight className="size-3.5 rtl:rotate-180" />
              </Link>
            </div>
            <div className="rounded-2xl border border-line bg-paper p-5">
              <p className="label">Rating</p>
              <div className="mt-2 flex items-center gap-2">
                <Stars value={5} />
                <span className="text-[12px] text-steel">{t('program.verifiedAthletes')}</span>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-steel">{t('program.ratingNote')}</p>
            </div>
          </aside>
        </div>
      </Container>
      </div>
    </>
  )
}
