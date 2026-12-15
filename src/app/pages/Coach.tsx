import { ArrowUpRight, Check, Clock, Plus, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { CoachEnquiry, CoachProfile, CoachReview, CoachService, CoachSubscriptionView } from '../../shared/types'
import { CoachShell } from '../components/AppShell'
import { Badge, Button, EmptyState, ErrorPanel, Field, Input, LinkButton, Loader, Select, Stars, Textarea } from '../components/ui'
import { api, formatDate, formatDzd } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

function VerificationBanner({ coach }: { coach: CoachProfile }) {
  const { t } = useI18n()
  if (coach.verified === 'approved') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 border border-moss/30 bg-moss/5 p-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="size-5 text-moss" />
          <div>
            <p className="text-[13px] font-medium text-moss">{t('coach.approvedNote')}</p>
            <p className="text-[12px] text-steel">Your profile is listed in the coach directory.</p>
          </div>
        </div>
        <Link to={`/coaches/${coach.slug}`} className="inline-flex items-center gap-1 text-[12px] font-medium hover:underline">
          {t('coach.viewProfile')} <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    )
  }
  if (coach.verified === 'pending') {
    return (
      <div className="flex items-center gap-3 border border-[#b98a2c]/30 bg-[#b98a2c]/5 p-4">
        <Clock className="size-5 text-[#8a6416]" />
        <div>
          <p className="text-[13px] font-medium text-[#8a6416]">{t('coach.pendingNote')}</p>
          <p className="text-[12px] text-steel">An admin reviews your profile. You can still edit it while you wait.</p>
        </div>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-3 border border-ember/30 bg-ember/5 p-4">
      <X className="size-5 text-ember" />
      <div>
        <p className="text-[13px] font-medium text-ember">{t('coach.rejectedNote')}</p>
        <p className="text-[12px] text-steel">Update your details and submit again.</p>
      </div>
    </div>
  )
}

export function CoachApply() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    city: 'Algiers',
    account_type: 'Calisthenics coach',
    experience: '',
    bio: '',
    specialties: '',
    hourly_rate: '3500',
    image_url: '',
    video_url: '',
    instagram: '',
    youtube: '',
    website: '',
  })
  const [services, setServices] = useState<CoachService[]>([{ name: 'Online coaching, monthly', price: 9000, duration: '4 weeks' }])
  const [state, setState] = useState({ sending: false, error: '' })
  useSeo({ title: t('coach.apply'), description: 'Apply for a verified STHENOS coach profile. Manual verification of certifications and competition record.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setState({ sending: true, error: '' })
    try {
      await api('/coach/apply', {
        method: 'POST',
        body: {
          ...form,
          specialties: form.specialties.split(',').map((item) => item.trim()).filter(Boolean),
          services,
          social_media: { instagram: form.instagram, youtube: form.youtube, website: form.website },
        },
      })
      navigate('/coach')
    } catch (cause) {
      setState({ sending: false, error: cause instanceof Error ? cause.message : 'Could not send the application.' })
    }
  }

  const updateService = (index: number, key: keyof CoachService, value: string) => {
    setServices((current) => current.map((service, i) => (i === index ? { ...service, [key]: key === 'price' ? Number(value) : value } : service)))
  }

  const inputClass = ''
  return (
    <CoachShell title={t('coach.apply')} lead={t('coach.applyNote')}>
      <form onSubmit={submit} className="max-w-3xl space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('common.name')} htmlFor="full_name">
            <Input id="full_name" required value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} />
          </Field>
          <Field label={t('common.email')} htmlFor="apply-email">
            <Input id="apply-email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </Field>
          <Field label={t('common.city')} htmlFor="city">
            <Select id="city" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })}>
              {['Algiers', 'Oran', 'Constantine', 'Annaba', 'Setif', 'Tlemcen', 'Other'].map((city) => (
                <option key={city}>{city}</option>
              ))}
            </Select>
          </Field>
          <Field label={t('coach.roleTitle')} htmlFor="account_type">
            <Input id="account_type" value={form.account_type} onChange={(event) => setForm({ ...form, account_type: event.target.value })} />
          </Field>
          <Field label={t('coaches.experience')} htmlFor="experience" hint="Years, certifications, competition record.">
            <Input id="experience" required value={form.experience} onChange={(event) => setForm({ ...form, experience: event.target.value })} placeholder="8 years coaching, streetlifting national medalist" />
          </Field>
          <Field label={t('coaches.hourly')} htmlFor="hourly_rate">
            <Input id="hourly_rate" type="number" min="0" step="100" value={form.hourly_rate} onChange={(event) => setForm({ ...form, hourly_rate: event.target.value })} />
          </Field>
        </div>
        <Field label={t('common.specialty')} htmlFor="specialties" hint="Comma separated. For example: Statics, Planche, Handstand.">
          <Input id="specialties" required value={form.specialties} onChange={(event) => setForm({ ...form, specialties: event.target.value })} placeholder="Statics, Planche, Handstand" />
        </Field>
        <Field label="Bio" htmlFor="bio" hint="At least 80 characters. How you coach, who you coach, what you do not do.">
          <Textarea id="bio" required minLength={80} rows={6} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} />
        </Field>

        <div>
          <p className="label">Services</p>
          <div className="mt-2 space-y-2">
            {services.map((service, index) => (
              <div key={index} className="grid gap-2 border border-line bg-paper p-3 sm:grid-cols-[1fr_110px_120px_auto]">
                <Input value={service.name} onChange={(event) => updateService(index, 'name', event.target.value)} placeholder="Service name" aria-label="Service name" className={inputClass} />
                <Input type="number" min="0" value={service.price} onChange={(event) => updateService(index, 'price', event.target.value)} placeholder="Price" aria-label="Service price" />
                <Input value={service.duration} onChange={(event) => updateService(index, 'duration', event.target.value)} placeholder="Duration" aria-label="Service duration" />
                <Button type="button" variant="ghost" size="sm" onClick={() => setServices((current) => current.filter((_, i) => i !== index))} disabled={services.length === 1} aria-label="Remove service">
                  <X className="size-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => setServices((current) => [...current, { name: '', price: 3000, duration: '45 min' }])}>
            <Plus className="size-3.5" /> Add service
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Profile image URL" htmlFor="image_url" hint="A clear portrait works best.">
            <Input id="image_url" value={form.image_url} onChange={(event) => setForm({ ...form, image_url: event.target.value })} placeholder="/images/sthenos/coach-adam.jpg" />
          </Field>
          <Field label="Video URL" htmlFor="video_url" hint="A coaching or technique video.">
            <Input id="video_url" value={form.video_url} onChange={(event) => setForm({ ...form, video_url: event.target.value })} />
          </Field>
          <Field label="Instagram" htmlFor="instagram">
            <Input id="instagram" value={form.instagram} onChange={(event) => setForm({ ...form, instagram: event.target.value })} placeholder="@handle" />
          </Field>
          <Field label="YouTube" htmlFor="youtube">
            <Input id="youtube" value={form.youtube} onChange={(event) => setForm({ ...form, youtube: event.target.value })} />
          </Field>
        </div>

        {state.error ? <p className="border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{state.error}</p> : null}
        <div className="flex items-center gap-3 border-t border-line pt-5">
          <Button type="submit" size="lg" loading={state.sending}>
            {t('common.send')}
          </Button>
          <p className="text-[12px] text-steel">Approval takes two working days. The badge appears only after an admin checks your details.</p>
        </div>
      </form>
    </CoachShell>
  )
}

export function CoachProfileEditor() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ coach: CoachProfile | null; subscription: CoachSubscriptionView | null }>('/coach/profile')
  const [form, setForm] = useState<Partial<CoachProfile> | null>(null)
  const [services, setServices] = useState<CoachService[]>([])
  const [state, setState] = useState({ saving: false, message: '', error: '' })
  useSeo({ title: t('coach.title'), description: 'Edit your coach profile and see your verification status.' })

  if (loading) return <CoachShell title={t('coach.title')}><Loader /></CoachShell>
  if (error) return <CoachShell title={t('coach.title')}><ErrorPanel message={error.message} onRetry={reload} /></CoachShell>

  const coach = data?.coach
  if (!coach) {
    return (
      <CoachShell title={t('coach.title')}>
        <EmptyState
          title="You do not have a coach profile yet."
          body="Apply with your certifications, experience and services. An admin reviews every application by hand."
          action={<LinkButton to="/coach/apply">{t('coach.apply')}</LinkButton>}
        />
      </CoachShell>
    )
  }

  const current = form ?? coach
  const currentServices = form ? services : coach.services
  const serviceLimit = data?.subscription?.service_limit ?? 3
  const update = (key: keyof CoachProfile, value: string | number) => {
    if (!form) setServices(coach.services)
    setForm({ ...(form ?? coach), [key]: value })
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setState({ saving: true, message: '', error: '' })
    try {
      const data = await api<{ coach: CoachProfile }>('/coach/profile', {
        method: 'PUT',
        body: { ...current, services: form ? services : coach.services, social_media: current.social_media },
      })
      setForm(data.coach)
      setState({ saving: false, message: t('admin.saved'), error: '' })
      reload()
    } catch (cause) {
      setState({ saving: false, message: '', error: cause instanceof Error ? cause.message : 'Could not save.' })
    }
  }

  const missing: string[] = []
  if (!current.full_name) missing.push('Name')
  if (!current.bio || current.bio.length < 80) missing.push('Bio (80+ chars)')
  if (!current.specialties || current.specialties.length === 0) missing.push('Specialties')
  if (!currentServices || currentServices.length === 0) missing.push('Services')
  if (!current.image_url) missing.push('Photo')
  const completion = Math.round(((5 - missing.length) / 5) * 100)

  return (
    <CoachShell
      title={coach.full_name}
      lead={`${coach.city} · ${coach.experience}`}
      action={
        <div className="flex items-center gap-2">
          {data?.subscription?.pro ? <Badge tone="pro">{t('coaches.pro')}</Badge> : null}
          {data?.subscription?.founding ? <Badge tone="founding">{t('coaches.founding')}</Badge> : null}
          {coach.verified === 'approved' ? <Badge tone="verified"><ShieldCheck className="size-3" /> {t('common.verified')}</Badge> : <Badge tone="pending">{coach.verified}</Badge>}
          {coach.verified === 'approved' ? <LinkButton to={`/coaches/${coach.slug}`} variant="outline" size="sm">{t('coach.viewProfile')}</LinkButton> : null}
        </div>
      }
    >
      <div className="space-y-6">
        <VerificationBanner coach={coach} />

        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="border border-line bg-paper p-5">
            <p className="label">{t('coach.profileCompletion') ?? 'Profile completion'}</p>
            <div className="mt-3 h-2 w-full bg-bone-2">
              <div className="h-full bg-ember transition-[width] duration-[var(--dur-2)] motion-reduce:transition-none" style={{ width: `${completion}%` }} />
            </div>
            <p className="mt-2 text-[12px] tabular-nums text-steel">{completion}%</p>
            {missing.length > 0 ? (
              <ul className="mt-3 space-y-1 text-[12px] text-steel">
                {missing.map((item) => (
                  <li key={item} className="flex items-center gap-2"><X className="size-3 text-ember" /> {item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[12px] text-moss">{t('coach.profileReady') ?? 'Profile ready for review.'}</p>
            )}
          </div>

          <div className="border border-line bg-paper p-5 lg:sticky lg:top-20">
            <p className="label">{t('coach.publicCard') ?? 'Public card preview'}</p>
            <div className="mt-3 border border-line bg-bone p-4">
              <p className="text-[14px] font-medium">{current.full_name || '—'}</p>
              <p className="text-[11px] text-steel">{current.city} · {current.experience}</p>
              <p className="mt-2 text-[12.5px] text-steel line-clamp-2">{current.bio || '—'}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(current.specialties ?? []).map((specialty) => (
                  <span key={specialty} className="border border-line bg-paper px-2 py-0.5 text-[10px]">{specialty}</span>
                ))}
              </div>
              <p className="mt-3 font-display text-[20px] tabular-nums">{formatDzd(Number(current.hourly_rate ?? 0), locale)}/hr</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="border border-line bg-paper p-4">
            <p className="label">{t('coach.rating')}</p>
            <div className="mt-2 flex items-center gap-2">
              <Stars value={coach.rating} />
              <span className="text-[13px] font-medium">{coach.rating.toFixed(1)}</span>
            </div>
            <p className="mt-1 text-[11px] text-steel">{coach.review_count} reviews</p>
          </div>
          <div className="border border-line bg-paper p-4">
            <p className="label">{t('coach.hourlyRate')}</p>
            <p className="font-display mt-1 text-[26px] tabular-nums">{formatDzd(coach.hourly_rate, locale)}</p>
          </div>
          <div className="border border-line bg-paper p-4">
            <p className="label">{t('coach.memberSince')}</p>
            <p className="mt-2 text-[14px]">{formatDate(coach.created_at, locale)}</p>
          </div>
        </div>

        <form onSubmit={save} className="border border-line bg-paper p-5">
          <h2 className="font-display text-[22px]">{t('coach.profile')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={t('common.name')} htmlFor="coach-name">
              <Input id="coach-name" value={current.full_name} onChange={(event) => update('full_name', event.target.value)} />
            </Field>
            <Field label={t('common.email')} htmlFor="coach-email">
              <Input id="coach-email" type="email" value={current.email} onChange={(event) => update('email', event.target.value)} />
            </Field>
            <Field label={t('common.city')} htmlFor="coach-city">
              <Select id="coach-city" value={current.city} onChange={(event) => update('city', event.target.value)}>
                {['Algiers', 'Oran', 'Constantine', 'Annaba', 'Setif', 'Tlemcen', 'Other'].map((city) => (
                  <option key={city}>{city}</option>
                ))}
              </Select>
            </Field>
            <Field label={t('coaches.hourly')} htmlFor="coach-rate">
              <Input id="coach-rate" type="number" min="0" step="100" value={current.hourly_rate} onChange={(event) => update('hourly_rate', Number(event.target.value))} />
            </Field>
            <Field label={t('coaches.experience')} htmlFor="coach-exp">
              <Input id="coach-exp" value={current.experience} onChange={(event) => update('experience', event.target.value)} />
            </Field>
            <Field label={t('common.specialty')} htmlFor="coach-spec" hint="Comma separated.">
              <Input id="coach-spec" value={(current.specialties ?? []).join(', ')} onChange={(event) => setForm({ ...(form ?? coach), specialties: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) })} />
            </Field>
          </div>
          <Field label="Bio" htmlFor="coach-bio" className="mt-4">
            <Textarea id="coach-bio" rows={6} value={current.bio} onChange={(event) => update('bio', event.target.value)} />
          </Field>
          <Field label={`Services (${currentServices.length}/${serviceLimit})`} className="mt-4" hint={serviceLimit < 6 ? 'The Coach plan allows 3 services. Pro allows 6.' : undefined}>
            <div className="space-y-2">
              {currentServices.map((service, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_110px_120px_auto]">
                  <Input value={service.name} onChange={(event) => { const next = currentServices.map((item, i) => (i === index ? { ...item, name: event.target.value } : item)); if (!form) setForm(coach); setServices(next); update('services', next as unknown as string) }} placeholder="Service" />
                  <Input type="number" value={service.price} onChange={(event) => { const next = currentServices.map((item, i) => (i === index ? { ...item, price: Number(event.target.value) } : item)); if (!form) setForm(coach); setServices(next) }} placeholder="Price" />
                  <Input value={service.duration} onChange={(event) => { const next = currentServices.map((item, i) => (i === index ? { ...item, duration: event.target.value } : item)); if (!form) setForm(coach); setServices(next) }} placeholder="Duration" />
                  <Button type="button" variant="ghost" size="sm" onClick={() => { const next = currentServices.filter((_, i) => i !== index); if (!form) setForm(coach); setServices(next) }} aria-label="Remove service">
                    <X className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-2" disabled={currentServices.length >= serviceLimit} onClick={() => { if (!form) setForm(coach); setServices([...currentServices, { name: '', price: 3000, duration: '45 min' }]) }}>
              <Plus className="size-3.5" /> Add service
            </Button>
            {currentServices.length >= serviceLimit ? <p className="mt-2 text-[11px] text-steel">{t('plans.includes')}: {serviceLimit} {t('plans.services')}. <Link to="/coach/plans" className="underline hover:text-ink">{t('coach.plans')}</Link></p> : null}
          </Field>
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <Button type="submit" loading={state.saving}>{t('common.save')}</Button>
            {state.message ? <span role="status" aria-live="polite" className="text-[12px] text-moss">{state.message}</span> : null}
            {state.error ? <span role="alert" aria-live="assertive" className="text-[12px] text-ember">{state.error}</span> : null}
          </div>
        </form>
      </div>
    </CoachShell>
  )
}

export function CoachEnquiries() {
  const { t } = useI18n()
  const { data, loading, error, reload } = useApi<{ enquiries: CoachEnquiry[] }>('/coach/enquiries')
  useSeo({ title: t('coach.enquiries'), description: 'Client enquiries for your STHENOS coach profile.' })

  const setStatus = async (id: string, status: string) => {
    await api(`/coach/enquiries/${id}`, { method: 'PATCH', body: { status } })
    reload()
  }

  return (
    <CoachShell title={t('coach.enquiries')} lead={t('coach.enquiriesLead')}>
      {loading ? <Loader /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.enquiries.length === 0 ? (
        <EmptyState title={t('coach.noEnquiries')} body={t('coach.noEnquiriesBody')} action={<LinkButton to="/coaches" variant="outline">{t('nav.coaches')}</LinkButton>} />
      ) : (
        <div className="divide-y divide-line border-y border-line">
          {data?.enquiries.map((enquiry) => (
            <article key={enquiry.id} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-block size-2 rounded-full ${enquiry.status === 'new' ? 'bg-ember' : enquiry.status === 'replied' ? 'bg-moss' : 'bg-steel'}`} />
                  <p className="text-[14px] font-medium">{enquiry.client_name}</p>
                  <span className="label">{enquiry.program_focus}</span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-steel">{enquiry.client_email} · {formatDate(enquiry.created_at)}</p>
                <p className="mt-3 text-[13.5px] leading-relaxed">{enquiry.message}</p>
              </div>
              <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                <Button variant="outline" size="sm" className="h-11" onClick={() => void setStatus(enquiry.id, 'read')}>{t('coach.markRead')}</Button>
                <Button variant="outline" size="sm" className="h-11" onClick={() => void setStatus(enquiry.id, 'replied')}>
                  <Check className="size-3.5" /> {t('coach.markReplied')}
                </Button>
                <a href={`mailto:${enquiry.client_email}?subject=STHENOS coaching enquiry`} className="inline-flex h-9 items-center gap-1 border border-line px-3 text-[13px] hover:border-ink">
                  {t('coach.emailClient')} <ArrowUpRight className="size-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </CoachShell>
  )
}

export function CoachReviews() {
  const { t } = useI18n()
  const { data, loading, error, reload } = useApi<{ reviews: CoachReview[]; rating: number; review_count: number }>('/coach/reviews')
  useSeo({ title: t('common.reviews'), description: 'Reviews on your STHENOS coach profile.' })

  return (
    <CoachShell title={t('common.reviews')} lead={t('coach.reviewsLead')}>
      {loading ? <Loader /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : (
        <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
          <div className="h-fit border border-line bg-paper p-5">
            <p className="label">{t('coach.averageRating')}</p>
            <p className="font-display mt-2 text-[56px] leading-none">{data?.rating.toFixed(1) ?? '—'}</p>
            <div className="mt-2"><Stars value={data?.rating ?? 0} size={16} /></div>
            <p className="mt-2 text-[12px] text-steel">{data?.review_count ?? 0} reviews from athletes</p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {data && data.reviews.length === 0 ? <EmptyState title={t('coaches.noReviews')} /> : null}
            {data?.reviews.map((review) => (
              <article key={review.id} className="grid gap-2 py-5 sm:grid-cols-[1fr_auto] sm:items-start">
                <div>
                  <p className="text-[14px] font-medium">{review.author_name}</p>
                  <p className="mt-1 font-mono text-[11px] text-steel">{formatDate(review.created_at)}</p>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-steel">{review.content}</p>
                </div>
                <div className="sm:text-end"><Stars value={review.rating} size={13} /></div>
              </article>
            ))}
          </div>
        </div>
      )}
    </CoachShell>
  )
}
