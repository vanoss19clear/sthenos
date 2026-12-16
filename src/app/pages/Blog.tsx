import { ArrowLeft, ArrowRight, Clock, Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import type { Article } from '../../shared/types'
import { Badge, Container, CoverImage, ErrorPanel, LinkButton, PageHead, RouteSkeleton, SkeletonRows } from '../components/ui'
import { Reveal } from '../components/motion'
import { formatDate } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

export function Blog() {
  const { t, locale } = useI18n()
  const [category, setCategory] = useState('')
  const { data, loading, error, reload } = useApi<{ articles: Article[]; total: number; categories: string[] }>(`/articles${category ? `?category=${encodeURIComponent(category)}` : ''}`, [category])
  useSeo({
    title: t('blog.title'),
    description: 'Calisthenics training notes on planche, handstand, nutrition, recovery and the first pull-up. Written by STHENOS coaches.',
    path: '/blog',
  })

  const featured = data?.articles.find((article) => article.featured)
  const rest = data?.articles.filter((article) => article.id !== featured?.id) ?? []

  return (
    <>
      <PageHead dark eyebrow={t('nav.blog')} title={t('blog.title')} lead={t('blog.lead')} />
      <Container className="py-8 sm:py-12">
        <div className="flex flex-wrap gap-2 border-b border-line pb-6">
          <button type="button" onClick={() => setCategory('')} className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors md:min-h-0 ${!category ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}>
            {t('common.all')}
          </button>
          {(data?.categories ?? []).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(category === item ? '' : item)}
              className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors md:min-h-0 ${category === item ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-8">
            <SkeletonRows count={5} />
          </div>
        ) : error ? (
          <ErrorPanel message={error.message} onRetry={reload} />
        ) : (
          <>
            {featured ? (
              <Reveal>
                <Link to={`/blog/${featured.slug}`} className="group relative mt-10 block overflow-hidden rounded-2xl border border-line">
                  <CoverImage src={featured.image_url} alt={featured.title} seed={featured.slug} label={featured.category} className="aspect-[16/7] w-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
                    <Badge tone="category">{featured.category}</Badge>
                    <h2 className="font-display mt-3 max-w-3xl text-balance text-[clamp(30px,5vw,56px)] leading-[0.95] text-bone group-hover:text-acid">
                      {featured.title}
                    </h2>
                    <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-bone/70">{featured.excerpt}</p>
                    <div className="mt-4 flex items-center gap-3 font-mono text-[11px] text-bone/60">
                      <span>{featured.author}</span>
                      <span>·</span>
                      <span>{formatDate(featured.published_at, locale)}</span>
                      <span>·</span>
                      <span>{featured.read_time} min</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ) : null}
            <div className="mt-10 divide-y divide-line border-t border-line">
              {rest.map((article) => (
                <Reveal key={article.id}>
                  <Link to={`/blog/${article.slug}`} className="group grid gap-4 py-6 sm:grid-cols-[120px_1fr_auto] sm:items-baseline sm:gap-6">
                    <span className="font-mono text-[11px] tabular-nums text-steel">{formatDate(article.published_at, locale)}</span>
                    <div>
                      <h3 className="font-display text-[22px] leading-[1.05] group-hover:text-ember">{article.title}</h3>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-steel">{article.excerpt}</p>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-steel">{article.read_time} min</span>
                  </Link>
                </Reveal>
              ))}
            </div>
            {data && data.articles.length === 0 ? <p className="py-10 text-[14px] text-steel">{t('common.noResults')}</p> : null}
          </>
        )}
      </Container>
    </>
  )
}

function renderContent(content: string) {
  return content.split('\n\n').map((block, index) => {
    const trimmed = block.trim()
    if (!trimmed) return null
    if (trimmed.startsWith('## ')) {
      return (
        <h2 key={index} className="font-display mt-12 text-[clamp(22px,3vw,30px)] text-ink">
          {trimmed.replace('## ', '')}
        </h2>
      )
    }
    if (trimmed.startsWith('> ')) {
      return (
        <blockquote key={index} className="my-10 border-s-2 border-acid ps-6 font-display text-[clamp(22px,2.6vw,30px)] leading-[1.2] text-ink">
          {trimmed.replace(/^> /, '')}
        </blockquote>
      )
    }
    return (
      <p key={index} className="mt-6 text-[17px] leading-[1.8] text-ink/85">
        {trimmed}
      </p>
    )
  })
}

export function ArticleDetail() {
  const { slug = '' } = useParams()
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ article: Article; locked: boolean }>(`/articles/${slug}`)

  useSeo({
    title: data?.article.title ?? 'Article',
    description: data?.article.excerpt ?? 'A STHENOS training article.',
    image: data?.article.image_url,
    type: 'article',
    path: `/blog/${slug}`,
  })

  if (loading) {
    return <RouteSkeleton />
  }
  if (error || !data) {
    return (
      <Container className="pt-28">
        <ErrorPanel message={error?.message ?? 'Article not found.'} onRetry={reload} />
      </Container>
    )
  }

  const { article, locked } = data

  return (
    <article className="pt-24">
      <Container className="max-w-[68ch] py-10 sm:py-14">
        <Link to="/blog" className="inline-flex items-center gap-1 text-[12px] text-steel hover:text-ink">
          <ArrowLeft className="size-3.5 rtl:rotate-180" /> {t('blog.title')}
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums text-steel">
          <span className="text-ink">{article.author}</span>
          <span>·</span>
          <span>{formatDate(article.published_at, locale)}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" /> {article.read_time} min
          </span>
          <Badge tone="neutral">{article.category}</Badge>
          {article.premium ? <Badge tone="premium">{t('common.premium')}</Badge> : null}
        </div>
        <h1 className="font-display mt-6 text-balance text-[clamp(36px,6vw,64px)] leading-[0.95]">{article.title}</h1>
        <p className="mt-6 text-[19px] leading-[1.6] text-steel">{article.excerpt}</p>
        <CoverImage src={article.image_url} alt={article.title} seed={article.slug} label={article.category} className="mt-8 aspect-[16/9] w-full rounded-2xl border border-line" />

        {locked ? (
          <div className="mt-10 rounded-2xl border border-line bg-paper p-8 text-center">
            <Lock className="mx-auto size-5 text-ember" />
            <h2 className="font-display mt-4 text-[26px]">{t('blog.premiumNote')}</h2>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <LinkButton to={`/login?next=/blog/${article.slug}`}>{t('nav.login')}</LinkButton>
              <LinkButton to="/signup" variant="outline">
                {t('nav.signup')}
              </LinkButton>
            </div>
          </div>
        ) : (
          <div className="mt-10">{renderContent(article.content)}</div>
        )}

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-[12px] text-steel">Written by {article.author} for STHENOS.</p>
          <Link to="/programs" className="inline-flex items-center gap-1 text-[13px] font-medium hover:text-ember">
            Train with a program <ArrowRight className="size-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </Container>
    </article>
  )
}
