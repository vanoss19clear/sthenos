import { ArrowUpRight, Check, Mail, MapPin, Send } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { PaymentSettings, Program } from '../../shared/types'
import { Badge, Button, Container, Field, Input, LinkButton, PageHead, Textarea } from '../components/ui'
import { api, formatDzd } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

export function About() {
  const { t } = useI18n()
  useSeo({
    title: t('about.title'),
    description: 'STHENOS is a calisthenics training system built in Algiers by coaches and athletes. Programs, a real exercise library, progress tracking and verified coaching.',
    path: '/about',
  })

  return (
    <>
      <PageHead eyebrow={`06 / ${t('nav.about')}`} title={t('about.title')} lead="STHENOS started on the seafront bars of Algiers, where good athletes were training without structure and good coaches had no verified place to be found." />
      <Container className="py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
          <div className="prose-sthenos max-w-[680px]">
            <p>
              The name comes from the Greek word for strength. Not size. Not aesthetics. Strength you can use: a pull-up you own, a handstand you can hold, a planche you built without hurting your elbows.
            </p>
            <p>
              We built STHENOS for athletes in Algeria and the wider Arabic- and French-speaking market. That fact shapes the product. Prices are in dinar. Payment runs on CCP, BaridiMob and Chargily because that is how people actually pay here. The interface works in English, French and Arabic, with a real right-to-left layout, not a translated afterthought.
            </p>
            <h2>What we will not do</h2>
            <p>
              We will not sell you a shortcut. There is no 30-day planche. We will not use hype language, fake transformations or a supplement shop. Every program states its level, its prerequisites and its test day. Every coach is checked by hand before a badge appears.
            </p>
            <h2>How the training is built</h2>
            <p>
              Programs are written as blocks of four to six weeks. Each block has a clear focus, two to four sessions a week and a standard for moving on. The exercise library holds the technique: cues, mistakes, progressions and regressions. When a program says “advanced tuck front lever”, the library explains exactly what that means.
            </p>
            <h2>Where we train</h2>
            <p>
              Algiers is home. Events run in Algiers, Oran and Constantine, and coaches on the platform work in all three. If you organise an event or run a gym and want to host a STHENOS workshop, write to us.
            </p>
            <h2>Who this is for</h2>
            <p>
              Beginners chasing a first pull-up. Intermediates chasing a handstand, a muscle-up or a heavier weighted pull-up. Advanced athletes chasing statics. Coaches who want a verified profile and serious clients. If you train, you belong here.
            </p>
          </div>
          <aside className="space-y-5">
            <div className="border border-line bg-paper p-6">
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
            <div className="bg-ink p-6 text-bone">
              <p className="label text-bone/40">Based in</p>
              <p className="font-display mt-2 text-[30px]">Algiers, Algeria</p>
              <p className="mt-2 text-[13px] text-bone/60">Events in Algiers, Oran and Constantine. Coaching online across the region.</p>
              <a href="mailto:hello@sthenos.dz" className="mt-4 inline-flex items-center gap-1 text-[13px] text-bone hover:text-ember">
                hello@sthenos.dz <ArrowUpRight className="size-3.5" />
              </a>
            </div>
            <div className="border border-line bg-paper p-6">
              <p className="label">Team</p>
              <p className="mt-3 text-[13px] leading-relaxed text-steel">Programs by Adam Mehri. Coaching directory includes Lina Haddad in Oran and Karim Belkacem in Constantine.</p>
              <Link to="/coaches" className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium hover:text-ember">
                Meet the coaches <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </aside>
        </div>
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
      <PageHead eyebrow={`07 / ${t('nav.pricing')}`} title={t('pricing.title')} lead={t('pricing.lead')} />
      <Container className="py-12 sm:py-16">
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="border border-line bg-paper p-6">
            <p className="label">Free account</p>
            <p className="font-display mt-3 text-[38px]">0 DZD</p>
            <p className="mt-2 text-[13px] leading-relaxed text-steel">Access to all free programs, the full exercise library, the community feed and progress tracking.</p>
            <ul className="mt-5 space-y-2 text-[13px]">
              {['Free programs and library', 'Progress tracker and chart', 'Community feed', 'Free events'].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 text-ember" /> {item}
                </li>
              ))}
            </ul>
            <LinkButton to="/signup" className="mt-6 w-full">
              {t('nav.signup')}
            </LinkButton>
          </div>
          <div className="border border-ink bg-ink p-6 text-bone lg:-mt-3 lg:mb-3">
            <div className="flex items-center justify-between">
              <p className="label text-bone/50">Paid program</p>
              <Badge tone="premium">Most athletes</Badge>
            </div>
            <p className="font-display mt-3 text-[38px]">3,500+ DZD</p>
            <p className="mt-2 text-[13px] leading-relaxed text-bone/65">One payment per program. Full training blocks, PDF download and lifetime access to the version you bought.</p>
            <ul className="mt-5 space-y-2 text-[13px] text-bone/85">
              {['Complete program blocks', 'Test days and standards', 'Admin-verified transfer', 'Access stays in your account'].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 text-ember" /> {item}
                </li>
              ))}
            </ul>
            <LinkButton to="/programs" variant="paper" className="mt-6 w-full">
              {t('nav.programs')}
            </LinkButton>
          </div>
          <div className="border border-line bg-paper p-6">
            <p className="label">Coaching</p>
            <p className="font-display mt-3 text-[38px]">By coach</p>
            <p className="mt-2 text-[13px] leading-relaxed text-steel">Each verified coach sets their own rate. Hourly sessions start around 3,000 DZD. Enquiries go straight to the coach.</p>
            <ul className="mt-5 space-y-2 text-[13px]">
              {['Movement screen', 'Individual programming', 'Video technique review', 'Competition preparation'].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 text-ember" /> {item}
                </li>
              ))}
            </ul>
            <LinkButton to="/coaches" variant="outline" className="mt-6 w-full">
              {t('nav.coaches')}
            </LinkButton>
          </div>
        </div>

        <div className="mt-16">
          <h2 className="font-display border-b border-line pb-4 text-[30px]">Program prices</h2>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-line text-start">
                  <th className="label py-3 text-start">Program</th>
                  <th className="label py-3 text-start">Level</th>
                  <th className="label py-3 text-start">Duration</th>
                  <th className="label py-3 text-end">Price</th>
                  <th className="label py-3 text-end"> </th>
                </tr>
              </thead>
              <tbody>
                {[...free, ...premium].map((program) => (
                  <tr key={program.id} className="border-b border-line">
                    <td className="py-3 pe-4 font-medium">{program.title}</td>
                    <td className="py-3 pe-4 text-steel">{program.difficulty}</td>
                    <td className="py-3 pe-4 text-steel">{program.duration}</td>
                    <td className="py-3 text-end tabular-nums">{formatDzd(program.price, locale)}</td>
                    <td className="py-3 text-end">
                      <Link to={`/programs/${program.slug}`} className="text-ember hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="font-display text-[30px]">Payment methods</h2>
            <div className="mt-5 space-y-3">
              {[
                { name: 'CCP', detail: settings.data?.settings.ccp_number ?? 'Algeria Post current account', note: 'Send a transfer, then upload the receipt.' },
                { name: 'BaridiMob', detail: settings.data?.settings.baridi_phone ?? 'Mobile transfer', note: 'Use the order number as the reference.' },
                { name: 'Chargily', detail: settings.data?.settings.chargily_enabled ? 'Card or Edahabia' : 'Available on request', note: 'A payment link is sent after the order.' },
              ].map((method) => (
                <div key={method.name} className="flex items-start justify-between gap-4 border border-line bg-paper p-4">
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
            <h2 className="font-display text-[30px]">Questions</h2>
            <div className="mt-5 divide-y divide-line border-y border-line">
              {[
                { q: 'Is this a subscription?', a: 'No. You buy a program once. There is no auto-renewal and no card stored.' },
                { q: 'How fast is verification?', a: 'One working day. An admin compares your receipt with the account statement, then unlocks the program.' },
                { q: 'Can I get a refund?', a: 'Write to us within seven days if the program does not match its description. Refunds are processed to the original method.' },
                { q: 'Do prices include tax?', a: 'Prices are shown in Algerian dinar. Any local tax is included in the displayed amount.' },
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
  useSeo({ title: t('contact.title'), description: 'Contact STHENOS about programs, coaching or events. Algiers, Algeria.' })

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
    <>
      <PageHead eyebrow={`08 / ${t('nav.contact')}`} title={t('contact.title')} lead={t('contact.lead')} />
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('common.name')} htmlFor="name">
                <Input id="name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} autoComplete="name" />
              </Field>
              <Field label={t('common.email')} htmlFor="email">
                <Input id="email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="email" />
              </Field>
            </div>
            <Field label={t('contact.subject')} htmlFor="subject">
              <select
                id="subject"
                value={form.subject}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
                className="w-full border border-line bg-paper px-3.5 py-2.5 text-[15px] focus:border-ink focus:outline-none"
              >
                <option>Training</option>
                <option>Program support</option>
                <option>Coaching application</option>
                <option>Events and partnerships</option>
                <option>Payments</option>
              </select>
            </Field>
            <Field label={t('contact.message')} htmlFor="message">
              <Textarea id="message" required minLength={10} rows={7} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
            </Field>
            {state.message ? <p className="flex items-center gap-2 border border-moss/30 bg-moss/5 p-3 text-[13px] text-moss"><Check className="size-4" /> {state.message}</p> : null}
            {state.error ? <p className="border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{state.error}</p> : null}
            <Button type="submit" size="lg" loading={state.sending}>
              <Send className="size-4" /> {t('common.send')}
            </Button>
          </form>
          <aside className="space-y-5">
            <div className="border border-line bg-paper p-6">
              <p className="label">Email</p>
              <a href="mailto:hello@sthenos.dz" className="mt-2 flex items-center gap-2 text-[15px] font-medium hover:text-ember">
                <Mail className="size-4" /> hello@sthenos.dz
              </a>
              <p className="mt-3 text-[12px] leading-relaxed text-steel">We reply within two working days, in English, French or Arabic.</p>
            </div>
            <div className="border border-line bg-paper p-6">
              <p className="label">Where we are</p>
              <p className="mt-2 flex items-center gap-2 text-[15px] font-medium">
                <MapPin className="size-4" /> Algiers, Algeria
              </p>
              <p className="mt-3 text-[12px] leading-relaxed text-steel">Coaching directory covers Algiers, Oran and Constantine. Events run in all three cities.</p>
            </div>
            <div className="bg-ink p-6 text-bone">
              <p className="label text-bone/40">Program support</p>
              <p className="mt-2 text-[13px] leading-relaxed text-bone/75">For an order that is still pending, include the order number in your message. It starts with STH-.</p>
            </div>
          </aside>
        </div>
      </Container>
    </>
  )
}

export function NotFound() {
  const { t } = useI18n()
  useSeo({ title: t('error.notFound'), description: 'This page does not exist.' })
  return (
    <Container className="flex min-h-[70svh] flex-col justify-center py-24">
      <p className="label">404</p>
      <h1 className="font-display mt-4 max-w-2xl text-[clamp(40px,7vw,84px)]">{t('error.notFound')}</h1>
      <p className="mt-4 max-w-md text-[15px] text-steel">The link may be old, or the program may have moved. Start again from the home page.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <LinkButton to="/">{t('error.goHome')}</LinkButton>
        <LinkButton to="/programs" variant="outline">
          {t('nav.programs')}
        </LinkButton>
      </div>
    </Container>
  )
}
