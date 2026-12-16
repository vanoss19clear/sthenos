import { ArrowUpRight, Check, Mail, MapPin, Send } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { PaymentSettings, Program } from '../../shared/types'
import { Badge, Button, Container, Field, Input, LinkButton, PageHead, Select, Textarea } from '../components/ui'
import { Reveal } from '../components/motion'
import { api, formatDzd } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

export function About() {
  const { t } = useI18n()
  useSeo({
    title: t('about.title'),
    description: 'STHENOS is a calisthenics training system built in Sétif by coaches and athletes. Programs, a real exercise library, progress tracking and verified coaching.',
    path: '/about',
  })

  return (
    <>
      <section className="border-b border-line bg-midnight pb-16 pt-28 text-bone sm:pb-24 sm:pt-36">
        <Container>
          <p className="label text-bone/50">{t('nav.about')}</p>
          <h1 className="font-display mt-6 max-w-4xl text-[clamp(44px,8vw,96px)] leading-[0.9]">
            Strength you can use. Built in Sétif, for the people who train.
          </h1>
          <p className="mt-8 max-w-2xl text-[17px] leading-relaxed text-bone/65">
            STHENOS started on the outdoor bars of Sétif, where good athletes were training without structure and good coaches had no verified place to be found.
          </p>
        </Container>
      </section>

      <Container className="py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
          <div className="space-y-8 text-[17px] leading-[1.8] text-ink/85">
            <Reveal>
              <p>
                The name comes from the Greek word for strength. Not size. Not aesthetics. Strength you can use: a pull-up you own, a handstand you can hold, a planche you built without hurting your elbows.
              </p>
            </Reveal>
            <Reveal>
              <p>
                We built STHENOS for athletes in Algeria and the wider Arabic- and French-speaking market. That fact shapes the product. Prices are in dinar. Payment runs on CCP, BaridiMob and Chargily because that is how people actually pay here. The interface works in English, French and Arabic, with a real right-to-left layout, not a translated afterthought.
              </p>
            </Reveal>
            <Reveal>
              <h2 className="font-display mt-4 text-[clamp(26px,3vw,36px)]">What we will not do</h2>
              <p className="mt-4">
                We will not sell you a shortcut. There is no 30-day planche. We will not use hype language, fake transformations or a supplement shop. Every program states its level, its prerequisites and its test day. Every coach is checked by hand before a badge appears.
              </p>
            </Reveal>
            <Reveal>
              <h2 className="font-display mt-4 text-[clamp(26px,3vw,36px)]">How the training is built</h2>
              <p className="mt-4">
                Programs are written as blocks of four to six weeks. Each block has a clear focus, two to four sessions a week and a standard for moving on. The exercise library holds the technique: cues, mistakes, progressions and regressions. When a program says “advanced tuck front lever”, the library explains exactly what that means.
              </p>
            </Reveal>
          </div>
          <aside className="space-y-5">
            <div className="rounded-2xl border border-line bg-paper p-6">
              <p className="label">Principles</p>
              <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-steel">
                {[
                  'Measure what matters: reps, load, hold time, body weight.',
                  'Progress one variable at a time.',
                  'Technique before volume, volume before intensity.',
                  'Recovery is part of the program.',
                  'A coach who does not train is not coaching here.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-ember" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-ink p-6 text-bone">
              <p className="label text-bone/40">{t('about.basedIn')}</p>
              <p className="font-display mt-2 text-[30px]">Sétif, Algeria</p>
              <p className="mt-2 text-[13px] text-bone/60">Events in Sétif, Algiers and Oran. Coaching online across the region.</p>
              <a href="mailto:hello@sthenos.dz" className="mt-4 inline-flex items-center gap-1 text-[13px] text-bone hover:text-ember">
                hello@sthenos.dz <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </aside>
        </div>

        {/* Full-bleed image band */}
        <Reveal>
          <div className="mt-20 overflow-hidden rounded-2xl border border-line">
            <img src="/images/sthenos/hero_calisthenics_athlete.jpg" alt="Calisthenics training in Sétif" width={1600} height={686} referrerPolicy="no-referrer" loading="lazy" decoding="async" className="aspect-[21/9] w-full object-cover" />
          </div>
        </Reveal>

        {/* Numbers row */}
        <Reveal>
          <div className="mt-20 grid grid-cols-2 gap-8 border-t border-line pt-12 sm:grid-cols-4">
            {[
              { value: '12', label: 'Programs' },
              { value: '50', label: 'Exercises' },
              { value: '3', label: 'Verified coaches' },
              { value: '6', label: 'Articles' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-[clamp(48px,7vw,80px)] leading-none tabular-nums">{stat.value}</p>
                <p className="label mt-3">{stat.label}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <div className="mt-20 grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-[clamp(26px,3vw,36px)]">{t('about.whereTrain')}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-steel">
                Sétif is home. Moussaab Mehri, known online as Adam_sw19, coaches from here. Events run in Sétif, Algiers and Oran, and coaches on the platform work across Algeria. If you organise an event or run a gym and want to host a STHENOS workshop, write to us.
              </p>
            </div>
            <div>
              <h2 className="font-display text-[clamp(26px,3vw,36px)]">Who this is for</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-steel">
                Beginners chasing a first pull-up. Intermediates chasing a handstand, a muscle-up or a heavier weighted pull-up. Advanced athletes chasing statics. Coaches who want a verified profile and serious clients. If you train, you belong here.
              </p>
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  )
}

export function Pricing() {
  const { t, locale } = useI18n()
  const programs = useApi<{ programs: Program[] }>('/programs?sort=price-low')
  const settings = useApi<{ settings: PaymentSettings }>('/payment-settings')
  useSeo({
    title: t('pricing.title'),
    description: 'STHENOS pricing in Algerian dinar. Free programs, paid programs from 3,500 DZD, no subscription. Pay by CCP, BaridiMob or Chargily.',
    path: '/pricing',
  })

  const free = programs.data?.programs.filter((program) => !program.premium) ?? []
  const premium = programs.data?.programs.filter((program) => program.premium) ?? []

  return (
    <>
      <PageHead dark eyebrow={t('nav.pricing')} title={t('pricing.title')} lead={t('pricing.lead')} />
      <Container className="py-12 sm:py-16">
        {/* Three large columns */}
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-8">
            <div>
              <p className="label">{t('pricing.freePlan')}</p>
              <p className="font-display mt-4 text-[clamp(48px,7vw,72px)] leading-none tabular-nums">0 <bdi dir="ltr" className="text-[24px] text-steel">DZD</bdi></p>
              <p className="mt-4 text-[14px] leading-relaxed text-steel">{t('pricing.freeBody')}</p>
              <ul className="mt-6 space-y-2 text-[13px]">
                {[t('pricing.f1'), t('pricing.f2'), t('pricing.f3'), t('pricing.f4')].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-ember" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <LinkButton to="/signup" className="mt-8 w-full">
              {t('nav.signup')}
            </LinkButton>
          </div>
          <div className="flex flex-col justify-between rounded-2xl border border-ink bg-ink p-8 text-bone lg:-mt-4 lg:mb-4">
            <div>
              <div className="flex items-center justify-between">
                <p className="label text-bone/50">{t('pricing.paidPlan')}</p>
                <Badge tone="premium">{t('pricing.mostAthletes')}</Badge>
              </div>
              <p className="font-display mt-4 text-[clamp(48px,7vw,72px)] leading-none tabular-nums">3,500<span className="text-[20px] text-bone/50">+</span> <bdi dir="ltr" className="text-[20px] text-bone/50">DZD</bdi></p>
              <p className="mt-4 text-[14px] leading-relaxed text-bone/65">{t('pricing.paidBody')}</p>
              <ul className="mt-6 space-y-2 text-[13px] text-bone/85">
                {[t('pricing.p1'), t('pricing.p2'), t('pricing.p3'), t('pricing.p4')].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-ember" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <LinkButton to="/programs" variant="paper" className="mt-8 w-full">
              {t('nav.programs')}
            </LinkButton>
          </div>
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-8">
            <div>
              <p className="label">{t('pricing.coachPlan')}</p>
              <p className="font-display mt-4 text-[clamp(36px,5vw,52px)] leading-none">{t('pricing.byCoach')}</p>
              <p className="mt-4 text-[14px] leading-relaxed text-steel">{t('pricing.coachBody')}</p>
              <ul className="mt-6 space-y-2 text-[13px]">
                {[t('pricing.c1'), t('pricing.c2'), t('pricing.c3'), t('pricing.c4')].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-ember" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <LinkButton to="/coaches" variant="outline" className="mt-8 w-full">
              {t('nav.coaches')}
            </LinkButton>
          </div>
        </div>

        {/* Founding coach offer — full-width band */}
        <Reveal>
          <div className="mt-16 rounded-2xl border border-acid/60 bg-midnight p-8 text-bone sm:p-12">
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <div>
                <p className="label text-acid">Founding coach offer</p>
                <h2 className="font-display mt-3 text-[clamp(32px,5vw,52px)] leading-[0.95]">
                  First 20 coaches: 6 months free, then Pro.
                </h2>
                <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-bone/65">
                  Apply with your certifications and competition record. Approved coaches get a verified badge and a profile in the directory.
                </p>
              </div>
              <div className="flex lg:justify-end">
                <LinkButton to="/coach/apply" variant="paper" size="lg">
                  {t('coach.apply')} <ArrowUpRight className="size-4" />
                </LinkButton>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Comparison table with hairlines */}
        <div className="mt-16">
          <h2 className="font-display border-b border-line pb-4 text-[30px]">{t('pricing.programPrices')}</h2>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-line text-start">
                  <th className="label py-3 text-start">{t('pricing.program')}</th>
                  <th className="label py-3 text-start">{t('common.level')}</th>
                  <th className="label py-3 text-start">{t('common.duration')}</th>
                  <th className="label py-3 text-end">{t('common.price')}</th>
                  <th className="label py-3 text-end"> </th>
                </tr>
              </thead>
              <tbody>
                {[...free, ...premium].map((program) => (
                  <tr key={program.id} className="border-b border-line">
                    <td className="py-3 pe-4 font-medium">{program.title}</td>
                    <td className="py-3 pe-4 text-steel">{program.difficulty}</td>
                    <td className="py-3 pe-4 text-steel">{program.duration}</td>
                    <td className="py-3 text-end font-mono tabular-nums">{formatDzd(program.price, locale)}</td>
                    <td className="py-3 text-end">
                      <Link to={`/programs/${program.slug}`} className="text-ember hover:underline">
                        {t('common.view')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[30px]">{t('pricing.paymentMethods')}</h2>
            <div className="mt-5 space-y-3">
              {[
                { name: 'CCP', detail: settings.data?.settings.ccp_number ?? t('pricing.ccpFallback'), note: t('pricing.methodCcpNote') },
                { name: 'BaridiMob', detail: settings.data?.settings.baridi_phone ?? t('pricing.baridiFallback'), note: t('pricing.methodBaridiNote') },
                { name: 'Chargily', detail: settings.data?.settings.chargily_enabled ? t('pricing.chargilyFallback') : t('pricing.onRequest'), note: t('pricing.methodChargilyNote') },
              ].map((method) => (
                <div key={method.name} className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-paper p-5">
                  <div>
                    <p className="text-[14px] font-medium">{method.name}</p>
                    <p className="mt-1 text-[12px] text-steel">{method.note}</p>
                  </div>
                  <p className="max-w-44 text-end text-[12px] text-steel">{method.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-display text-[30px]">{t('pricing.questions')}</h2>
            <div className="mt-5 divide-y divide-line border-y border-line">
              {[
                { q: t('pricing.q1'), a: t('pricing.a1') },
                { q: t('pricing.q2'), a: t('pricing.a2') },
                { q: t('pricing.q3'), a: t('pricing.a3') },
                { q: t('pricing.q4'), a: t('pricing.a4') },
              ].map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14px] font-medium">
                    {item.q}
                    <span className="text-ember transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-[13px] leading-relaxed text-steel">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </>
  )
}

export function Contact() {
  const { t } = useI18n()
  const [form, setForm] = useState({ name: '', email: '', subject: 'Training', message: '' })
  const [state, setState] = useState({ sending: false, message: '', error: '' })
  useSeo({ title: t('contact.title'), description: 'Contact STHENOS about programs, coaching or events. Sétif, Algeria.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setState({ sending: true, message: '', error: '' })
    try {
      const data = await api<{ message: string }>('/contact', { method: 'POST', body: form })
      setState({ sending: false, message: data.message, error: '' })
      setForm({ name: '', email: '', subject: 'Training', message: '' })
    } catch (cause) {
      setState({ sending: false, message: '', error: cause instanceof Error ? cause.message : 'Could not send the message.' })
    }
  }

  return (
    <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-[1fr_1.1fr]">
        <div className="relative hidden overflow-hidden bg-midnight p-12 text-bone lg:flex lg:flex-col lg:justify-between">
          <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative">
            <p className="label text-bone/40">{t('nav.contact')}</p>
            <h1 className="font-display mt-6 text-[clamp(40px,5vw,64px)] leading-[0.9]">{t('contact.title')}</h1>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-bone/60">{t('contact.lead')}</p>
            <div className="mt-10 space-y-4 text-[13px] text-bone/70">
              <p className="flex items-center gap-2"><Mail className="size-4 text-acid" /> hello@sthenos.dz</p>
              <p className="flex items-center gap-2"><MapPin className="size-4 text-acid" /> Sétif, Algeria</p>
            </div>
          </div>
          <div className="relative border-t border-bone/15 pt-5">
            <p className="text-[12px] text-bone/50">We reply within two working days, in English, French or Arabic.</p>
          </div>
        </div>
        <div className="flex items-center bg-bone px-5 py-14 sm:px-10 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <Link to="/" className="inline-flex items-center gap-1 text-[12px] text-steel hover:text-ink">
              <ArrowUpRight className="size-3.5" /> {t('nav.home')}
            </Link>
            <h2 className="font-display mt-6 text-[clamp(32px,4vw,44px)]">{t('contact.title')}</h2>
            <p className="mt-2 text-[14px] text-steel">{t('contact.lead')}</p>
            <form onSubmit={submit} className="mt-8 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('common.name')} htmlFor="name">
                  <Input id="name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} autoComplete="name" />
                </Field>
                <Field label={t('common.email')} htmlFor="email">
                  <Input id="email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="email" />
                </Field>
              </div>
              <Field label={t('contact.subject')} htmlFor="subject">
                <Select id="subject" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })}>
                  <option>{t('contact.subjectTraining')}</option>
                  <option>{t('contact.subjectProgram')}</option>
                  <option>{t('contact.subjectCoaching')}</option>
                  <option>{t('contact.subjectEvents')}</option>
                  <option>{t('contact.subjectPayments')}</option>
                </Select>
              </Field>
              <Field label={t('contact.message')} htmlFor="message">
                <Textarea id="message" required minLength={10} rows={7} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
              </Field>
              {state.message ? <p role="status" className="flex items-center gap-2 border border-moss/30 bg-moss/5 p-3 text-[13px] text-moss"><Check className="size-4" /> {state.message}</p> : null}
              {state.error ? <p className="border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{state.error}</p> : null}
              <Button type="submit" size="lg" loading={state.sending} className="w-full">
                <Send className="size-4" /> {t('common.send')}
              </Button>
                         </form>
          </div>
        </div>
      </div>
  )
}

export function NotFound() {
  const { t } = useI18n()
  useSeo({ title: t('error.notFound'), description: 'This page does not exist.' })
  return (
    <Container className="flex min-h-[70svh] flex-col justify-center py-24">
      <p className="label">404</p>
      <h1 className="font-display mt-4 max-w-2xl text-[clamp(40px,7vw,84px)]">{t('error.notFound')}</h1>
      <p className="mt-4 max-w-md text-[15px] text-steel">{t('error.notFoundBody')}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <LinkButton to="/">{t('error.goHome')}</LinkButton>
        <LinkButton to="/programs" variant="outline">
          {t('nav.programs')}
        </LinkButton>
      </div>
    </Container>
  )
}
