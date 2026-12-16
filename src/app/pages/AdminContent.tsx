import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import type { Article, EventItem, Exercise, Program } from '../../shared/types'
import { Badge, Button, EmptyState, ErrorPanel, Field, Input, Select, SkeletonRows, Textarea } from '../components/ui'
import { api, formatDate, formatDzd } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'
import { AdminShell } from './Admin'

const splitList = (value: string) => value.split(',').map((item) => item.trim()).filter(Boolean)
const splitLines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean)

function FormShell({ title, onCancel, children, onSubmit, saving }: { title: string; onCancel: () => void; children: React.ReactNode; onSubmit: () => void; saving: boolean }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      className="mb-6 rounded-2xl border border-ink/20 bg-paper p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[26px]">{title}</h2>
        <button type="button" onClick={onCancel} className="grid min-h-[44px] min-w-[44px] place-items-center rounded-full p-1.5 text-steel transition-colors hover:bg-bone-2 hover:text-ink md:min-h-0 md:min-w-0" aria-label="Close">
          <X className="size-4" />
        </button>
      </div>
      <div className="mt-4 space-y-4">{children}</div>
      <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
        <Button type="submit" loading={saving}>Save</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  )
}

/* ---------------------------------- programs --------------------------------- */

export function AdminPrograms() {
  const { locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ programs: (Program & { total_sessions: number })[] }>('/admin/programs')
  const [editing, setEditing] = useState<Record<string, any> | null>(null)
  const [saving, setSaving] = useState(false)
  const [blocksError, setBlocksError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  useSeo({ title: 'Program management', description: 'Create and edit STHENOS programs.' })

  const start = (program?: Program) => {
    setBlocksError('')
    setEditing(
      program
        ? { ...program, equipment: program.equipment.join(', '), prerequisites: program.prerequisites.join(', '), tags: program.tags.join(', '), blocks: JSON.stringify(program.workout_blocks, null, 2) }
        : {
            title: '',
            subtitle: '',
            description: '',
            difficulty: 'Beginner',
            duration: '8 weeks',
            category: 'Strength',
            price: 0,
            premium: false,
            featured: false,
            image_url: '',
            video_url: '',
            pdf_url: '',
            equipment: 'Pull-up bar',
            prerequisites: '',
            tags: '',
            blocks: '[]',
          },
    )
  }

  const save = async () => {
    if (!editing) return
    setSaving(true)
    setBlocksError('')
    try {
      let workout_blocks: unknown = []
      try {
        workout_blocks = JSON.parse(String(editing.blocks || '[]'))
        if (!Array.isArray(workout_blocks)) throw new Error('Blocks must be an array')
      } catch {
        setBlocksError('The blocks field must be valid JSON (an array of blocks).')
        setSaving(false)
        return
      }
      const body = {
        ...editing,
        equipment: splitList(String(editing.equipment ?? '')),
        prerequisites: splitList(String(editing.prerequisites ?? '')),
        tags: splitList(String(editing.tags ?? '')),
        price: Number(editing.price) || 0,
        premium: Boolean(editing.premium),
        featured: Boolean(editing.featured),
        workout_blocks,
        blocks: undefined,
      }
      if (editing.id) await api(`/admin/programs/${editing.id}`, { method: 'PUT', body })
      else await api('/admin/programs', { method: 'POST', body })
      setEditing(null)
      reload()
    } catch (cause) {
      setBlocksError(cause instanceof Error ? cause.message : 'Could not save the program.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    setConfirmDelete(null)
    await api(`/admin/programs/${id}`, { method: 'DELETE' })
    reload()
  }

  return (
    <AdminShell title="Programs" lead="Only premium programs need a price. Free programs ignore the price field." action={<Button size="sm" onClick={() => start()}><Plus className="size-3.5" /> New program</Button>}>
      {editing ? (
        <FormShell title={editing.id ? 'Edit program' : 'New program'} saving={saving} onCancel={() => setEditing(null)} onSubmit={() => void save()}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title"><Input value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} required /></Field>
            <Field label="Subtitle"><Input value={editing.subtitle} onChange={(event) => setEditing({ ...editing, subtitle: event.target.value })} /></Field>
            <Field label="Difficulty">
              <Select value={editing.difficulty} onChange={(event) => setEditing({ ...editing, difficulty: event.target.value })}>
                {['Beginner', 'Intermediate', 'Advanced'].map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Duration"><Input value={editing.duration} onChange={(event) => setEditing({ ...editing, duration: event.target.value })} /></Field>
            <Field label="Category"><Input value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })} /></Field>
            <Field label="Price (DZD)"><Input type="number" min="0" value={editing.price} onChange={(event) => setEditing({ ...editing, price: event.target.value })} /></Field>
            <Field label="Equipment (comma separated)"><Input value={editing.equipment} onChange={(event) => setEditing({ ...editing, equipment: event.target.value })} /></Field>
            <Field label="Prerequisites (comma separated)"><Input value={editing.prerequisites} onChange={(event) => setEditing({ ...editing, prerequisites: event.target.value })} /></Field>
            <Field label="Tags (comma separated)"><Input value={editing.tags} onChange={(event) => setEditing({ ...editing, tags: event.target.value })} /></Field>
            <Field label="Image URL"><Input value={editing.image_url} onChange={(event) => setEditing({ ...editing, image_url: event.target.value })} /></Field>
            <Field label="Video URL"><Input value={editing.video_url} onChange={(event) => setEditing({ ...editing, video_url: event.target.value })} /></Field>
            <Field label="PDF URL"><Input value={editing.pdf_url} onChange={(event) => setEditing({ ...editing, pdf_url: event.target.value })} /></Field>
          </div>
          <Field label="Description"><Textarea rows={3} value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></Field>
          <Field label="Workout blocks (JSON)" hint="Array of blocks with sessions and items. Keep the existing shape." error={blocksError}>
            <Textarea rows={14} className="font-mono text-[12px]" value={editing.blocks} onChange={(event) => setEditing({ ...editing, blocks: event.target.value })} />
          </Field>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={Boolean(editing.premium)} onChange={(event) => setEditing({ ...editing, premium: event.target.checked })} className="size-4 accent-ink" /> Premium</label>
            <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={Boolean(editing.featured)} onChange={(event) => setEditing({ ...editing, featured: event.target.checked })} className="size-4 accent-ink" /> Featured</label>
          </div>
        </FormShell>
      ) : null}

      {loading ? <SkeletonRows count={5} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full min-w-[720px] text-[13px]">
            <thead>
              <tr className="border-b border-line bg-bone/50">
                {['Title', 'Level', 'Price', 'Sessions', 'Flags', ''].map((head) => <th key={head} className="label px-5 py-3.5 text-start">{head}</th>)}
              </tr>
            </thead>
            <tbody>
              {data?.programs.map((program) => (
                <tr key={program.id} className="border-b border-line/70 last:border-b-0">
                  <td className="px-5 py-3.5"><p className="font-medium">{program.title}</p><p className="text-[11px] text-steel">/{program.slug}</p></td>
                  <td className="px-5 py-3.5">{program.difficulty}</td>
                  <td className="px-5 py-3.5 tabular-nums">{formatDzd(program.price, locale)}</td>
                  <td className="px-5 py-3.5 tabular-nums">{program.total_sessions}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-1">
                      {program.premium ? <Badge tone="premium">Premium</Badge> : <Badge tone="free">Free</Badge>}
                      {program.featured ? <Badge tone="ink">Featured</Badge> : null}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      {confirmDelete === program.id ? (
                        <div className="flex items-center gap-1.5 rounded-lg border border-ember/30 bg-ember/5 px-2.5 py-1">
                          <span className="text-[11px] font-medium text-ember">Delete?</span>
                          <Button size="sm" variant="danger" onClick={() => void remove(program.id)}>Yes</Button>
                          <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(null)}>No</Button>
                        </div>
                      ) : (
                        <>
                          <button type="button" onClick={() => start(program)} className="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg p-1.5 text-steel transition-colors hover:bg-bone-2 hover:text-ink md:min-h-0 md:min-w-0" aria-label="Edit"><Pencil className="size-4" /></button>
                          <button type="button" onClick={() => setConfirmDelete(program.id)} className="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg p-1.5 text-steel transition-colors hover:bg-ember/10 hover:text-ember md:min-h-0 md:min-w-0" aria-label="Delete"><Trash2 className="size-4" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  )
}

/* --------------------------------- exercises -------------------------------- */

export function AdminExercises() {
  const { data, loading, error, reload } = useApi<{ exercises: Exercise[] }>('/admin/exercises')
  const [editing, setEditing] = useState<Record<string, any> | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  useSeo({ title: 'Exercise management', description: 'Create and edit STHENOS exercises.' })

  const start = (exercise?: Exercise) => {
    setEditing(
      exercise
        ? {
            ...exercise,
            cues: exercise.cues.join('\n'),
            mistakes: exercise.mistakes.join('\n'),
            progressions: exercise.progressions.join(', '),
            regressions: exercise.regressions.join(', '),
            target_muscles: exercise.target_muscles.join(', '),
            tags: exercise.tags.join(', '),
          }
        : { name: '', category: 'Push', difficulty: 'Beginner', description: '', cues: '', mistakes: '', progressions: '', regressions: '', target_muscles: '', tags: '', video_url: '', image_url: '' },
    )
  }

  const save = async () => {
    if (!editing) return
    setSaving(true)
    try {
      const body = {
        ...editing,
        cues: splitLines(String(editing.cues ?? '')),
        mistakes: splitLines(String(editing.mistakes ?? '')),
        progressions: splitList(String(editing.progressions ?? '')),
        regressions: splitList(String(editing.regressions ?? '')),
        target_muscles: splitList(String(editing.target_muscles ?? '')),
        tags: splitList(String(editing.tags ?? '')),
      }
      if (editing.id) await api(`/admin/exercises/${editing.id}`, { method: 'PUT', body })
      else await api('/admin/exercises', { method: 'POST', body })
      setEditing(null)
      reload()
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    setConfirmDelete(null)
    await api(`/admin/exercises/${id}`, { method: 'DELETE' })
    reload()
  }

  return (
    <AdminShell title="Exercises" lead="The library is the reference for every program. Keep cues specific." action={<Button size="sm" onClick={() => start()}><Plus className="size-3.5" /> New exercise</Button>}>
      {editing ? (
        <FormShell title={editing.id ? 'Edit exercise' : 'New exercise'} saving={saving} onCancel={() => setEditing(null)} onSubmit={() => void save()}>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Name"><Input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} required /></Field>
            <Field label="Category">
              <Select value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })}>
                {['Push', 'Pull', 'Core', 'Statics', 'Handstand', 'Legs', 'Mobility'].map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Difficulty">
              <Select value={editing.difficulty} onChange={(event) => setEditing({ ...editing, difficulty: event.target.value })}>
                {['Beginner', 'Intermediate', 'Advanced'].map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Description"><Textarea rows={3} value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Cues (one per line)"><Textarea rows={5} value={editing.cues} onChange={(event) => setEditing({ ...editing, cues: event.target.value })} /></Field>
            <Field label="Mistakes (one per line)"><Textarea rows={5} value={editing.mistakes} onChange={(event) => setEditing({ ...editing, mistakes: event.target.value })} /></Field>
            <Field label="Progressions (comma separated)"><Input value={editing.progressions} onChange={(event) => setEditing({ ...editing, progressions: event.target.value })} /></Field>
            <Field label="Regressions (comma separated)"><Input value={editing.regressions} onChange={(event) => setEditing({ ...editing, regressions: event.target.value })} /></Field>
            <Field label="Target muscles (comma separated)"><Input value={editing.target_muscles} onChange={(event) => setEditing({ ...editing, target_muscles: event.target.value })} /></Field>
            <Field label="Tags (comma separated)"><Input value={editing.tags} onChange={(event) => setEditing({ ...editing, tags: event.target.value })} /></Field>
            <Field label="Video URL"><Input value={editing.video_url} onChange={(event) => setEditing({ ...editing, video_url: event.target.value })} /></Field>
            <Field label="Image URL"><Input value={editing.image_url} onChange={(event) => setEditing({ ...editing, image_url: event.target.value })} /></Field>
          </div>
        </FormShell>
      ) : null}
      {loading ? <SkeletonRows count={5} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.exercises.length === 0 ? <EmptyState title="No exercises." /> : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full min-w-[600px] text-[13px]">
            <thead>
              <tr className="border-b border-line bg-bone/50">{['Name', 'Category', 'Level', ''].map((head) => <th key={head} className="label px-5 py-3.5 text-start">{head}</th>)}</tr>
            </thead>
            <tbody>
              {data?.exercises.map((exercise) => (
                <tr key={exercise.id} className="border-b border-line/70 last:border-b-0">
                  <td className="px-5 py-3 font-medium">{exercise.name}</td>
                  <td className="px-5 py-3 text-steel">{exercise.category}</td>
                  <td className="px-5 py-3"><Badge tone={exercise.difficulty === 'Beginner' ? 'beginner' : exercise.difficulty === 'Intermediate' ? 'intermediate' : 'advanced'}>{exercise.difficulty}</Badge></td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {confirmDelete === exercise.id ? (
                        <div className="flex items-center gap-1.5 rounded-lg border border-ember/30 bg-ember/5 px-2.5 py-1">
                          <span className="text-[11px] font-medium text-ember">Delete?</span>
                          <Button size="sm" variant="danger" onClick={() => void remove(exercise.id)}>Yes</Button>
                          <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(null)}>No</Button>
                        </div>
                      ) : (
                        <>
                          <button type="button" onClick={() => start(exercise)} className="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg p-1.5 text-steel transition-colors hover:bg-bone-2 hover:text-ink md:min-h-0 md:min-w-0" aria-label="Edit"><Pencil className="size-4" /></button>
                          <button type="button" onClick={() => setConfirmDelete(exercise.id)} className="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg p-1.5 text-steel transition-colors hover:bg-ember/10 hover:text-ember md:min-h-0 md:min-w-0" aria-label="Delete"><Trash2 className="size-4" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  )
}

/* ----------------------------------- events ---------------------------------- */

export function AdminEvents() {
  const { locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ events: EventItem[] }>('/admin/events')
  const [editing, setEditing] = useState<Record<string, any> | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  useSeo({ title: 'Event management', description: 'Create and edit STHENOS events.' })

  const start = (event?: EventItem) => {
    setEditing(
      event
        ? { ...event, event_date: event.event_date.slice(0, 16), end_date: event.end_date.slice(0, 16) }
        : { title: '', description: '', event_date: '', end_date: '', location: 'Algiers', category: 'meetup', capacity: 30, price: 0, registration_link: '', status: 'upcoming', organizer: 'STHENOS', image_url: '' },
    )
  }

  const save = async () => {
    if (!editing) return
    setSaving(true)
    try {
      const body = { ...editing, capacity: Number(editing.capacity) || 0, price: Number(editing.price) || 0 }
      if (editing.id) await api(`/admin/events/${editing.id}`, { method: 'PUT', body })
      else await api('/admin/events', { method: 'POST', body })
      setEditing(null)
      reload()
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    setConfirmDelete(null)
    await api(`/admin/events/${id}`, { method: 'DELETE' })
    reload()
  }

  return (
    <AdminShell title="Events" lead="Upcoming events show on the home page and the events list." action={<Button size="sm" onClick={() => start()}><Plus className="size-3.5" /> New event</Button>}>
      {editing ? (
        <FormShell title={editing.id ? 'Edit event' : 'New event'} saving={saving} onCancel={() => setEditing(null)} onSubmit={() => void save()}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title"><Input value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} required /></Field>
            <Field label="Location"><Input value={editing.location} onChange={(event) => setEditing({ ...editing, location: event.target.value })} /></Field>
            <Field label="Starts"><Input type="datetime-local" value={editing.event_date} onChange={(event) => setEditing({ ...editing, event_date: event.target.value })} required /></Field>
            <Field label="Ends"><Input type="datetime-local" value={editing.end_date} onChange={(event) => setEditing({ ...editing, end_date: event.target.value })} /></Field>
            <Field label="Category">
              <Select value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })}>
                {['meetup', 'workshop', 'competition', 'camp', 'online'].map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={editing.status} onChange={(event) => setEditing({ ...editing, status: event.target.value })}>
                {['upcoming', 'completed', 'cancelled'].map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Capacity"><Input type="number" min="0" value={editing.capacity} onChange={(event) => setEditing({ ...editing, capacity: event.target.value })} /></Field>
            <Field label="Price (DZD)"><Input type="number" min="0" value={editing.price} onChange={(event) => setEditing({ ...editing, price: event.target.value })} /></Field>
            <Field label="Registration link"><Input value={editing.registration_link} onChange={(event) => setEditing({ ...editing, registration_link: event.target.value })} /></Field>
            <Field label="Image URL"><Input value={editing.image_url} onChange={(event) => setEditing({ ...editing, image_url: event.target.value })} /></Field>
          </div>
          <Field label="Description"><Textarea rows={4} value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></Field>
        </FormShell>
      ) : null}
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : (
        <div className="space-y-3">
          {data?.events.map((event) => (
            <article key={event.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper p-5">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone={event.status === 'upcoming' ? 'ink' : 'neutral'}>{event.status}</Badge>
                  <span className="label">{event.category}</span>
                </div>
                <p className="mt-1.5 text-[14.5px] font-medium">{event.title}</p>
                <p className="text-[11.5px] text-steel">{formatDate(event.event_date, locale, true)} · {event.location} · {formatDzd(event.price, locale)}</p>
              </div>
              <div className="flex gap-2">
                {confirmDelete === event.id ? (
                  <div className="flex items-center gap-1.5 rounded-xl border border-ember/30 bg-ember/5 px-3 py-1">
                    <span className="text-[12px] font-medium text-ember">Delete?</span>
                    <Button size="sm" variant="danger" onClick={() => void remove(event.id)}>Yes</Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(null)}>No</Button>
                  </div>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onClick={() => start(event)}><Pencil className="size-3.5" /> Edit</Button>
                    <Button size="sm" variant="danger" onClick={() => setConfirmDelete(event.id)} aria-label="Delete"><Trash2 className="size-3.5" /></Button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminShell>
  )
}

/* ---------------------------------- articles --------------------------------- */

export function AdminArticles() {
  const { data, loading, error, reload } = useApi<{ articles: Article[] }>('/admin/articles')
  const [editing, setEditing] = useState<Record<string, any> | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  useSeo({ title: 'Article management', description: 'Create and edit STHENOS journal articles.' })

  const start = (article?: Article) => {
    setEditing(
      article
        ? { ...article }
        : { title: '', excerpt: '', content: '', category: 'Training', author: 'STHENOS', image_url: '', read_time: 5, featured: false, premium: false, published_at: new Date().toISOString().slice(0, 10) },
    )
  }

  const save = async () => {
    if (!editing) return
    setSaving(true)
    try {
      const body = { ...editing, read_time: Number(editing.read_time) || 5 }
      if (editing.id) await api(`/admin/articles/${editing.id}`, { method: 'PUT', body })
      else await api('/admin/articles', { method: 'POST', body })
      setEditing(null)
      reload()
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    setConfirmDelete(null)
    await api(`/admin/articles/${id}`, { method: 'DELETE' })
    reload()
  }

  return (
    <AdminShell title="Articles" lead="Body copy supports simple paragraphs and ## headings." action={<Button size="sm" onClick={() => start()}><Plus className="size-3.5" /> New article</Button>}>
      {editing ? (
        <FormShell title={editing.id ? 'Edit article' : 'New article'} saving={saving} onCancel={() => setEditing(null)} onSubmit={() => void save()}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title"><Input value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} required /></Field>
            <Field label="Author"><Input value={editing.author} onChange={(event) => setEditing({ ...editing, author: event.target.value })} /></Field>
            <Field label="Category"><Input value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })} /></Field>
            <Field label="Read time (minutes)"><Input type="number" min="1" value={editing.read_time} onChange={(event) => setEditing({ ...editing, read_time: event.target.value })} /></Field>
            <Field label="Published date"><Input type="date" value={editing.published_at} onChange={(event) => setEditing({ ...editing, published_at: event.target.value })} /></Field>
            <Field label="Image URL"><Input value={editing.image_url} onChange={(event) => setEditing({ ...editing, image_url: event.target.value })} /></Field>
          </div>
          <Field label="Excerpt"><Textarea rows={2} value={editing.excerpt} onChange={(event) => setEditing({ ...editing, excerpt: event.target.value })} /></Field>
          <Field label="Content" hint="Paragraphs separated by a blank line. Start a heading with ##."><Textarea rows={16} value={editing.content} onChange={(event) => setEditing({ ...editing, content: event.target.value })} /></Field>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={Boolean(editing.featured)} onChange={(event) => setEditing({ ...editing, featured: event.target.checked })} className="size-4 accent-ink" /> Featured</label>
            <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={Boolean(editing.premium)} onChange={(event) => setEditing({ ...editing, premium: event.target.checked })} className="size-4 accent-ink" /> Members only</label>
          </div>
        </FormShell>
      ) : null}
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : (
        <div className="space-y-3">
          {data?.articles.map((article) => (
            <article key={article.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="label">{article.category}</span>
                  {article.featured ? <Badge tone="ink">Featured</Badge> : null}
                  {article.premium ? <Badge tone="premium">Members</Badge> : null}
                </div>
                <p className="mt-1.5 text-[14.5px] font-medium">{article.title}</p>
                <p className="text-[11.5px] text-steel">{article.author} · {formatDate(article.published_at)} · {article.read_time} min</p>
              </div>
              <div className="flex gap-2">
                {confirmDelete === article.id ? (
                  <div className="flex items-center gap-1.5 rounded-xl border border-ember/30 bg-ember/5 px-3 py-1">
                    <span className="text-[12px] font-medium text-ember">Delete?</span>
                    <Button size="sm" variant="danger" onClick={() => void remove(article.id)}>Yes</Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(null)}>No</Button>
                  </div>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onClick={() => start(article)}><Pencil className="size-3.5" /> Edit</Button>
                    <Button size="sm" variant="danger" onClick={() => setConfirmDelete(article.id)} aria-label="Delete"><Trash2 className="size-3.5" /></Button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminShell>
  )
}
