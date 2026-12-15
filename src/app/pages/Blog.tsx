import { ArrowLeft, ArrowRight, Clock, Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import type { Article } from '../../shared/types'
import { ArticleCard } from '../components/cards'
import { Badge, Container, CoverImage, ErrorPanel, LinkButton, Loader, PageHead } from '../components/ui'
import { formatDate } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

export function Blog() {
  const { t } = useI18n()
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
      <PageHead dark eyebrow={`05 / ${t('nav.blog')}`} title={t('blog.title')} lead={t('blog.lead')} />
      <Container className="py-8 sm:py-12">
        <div className="flex flex-wrap gap-2 border-b border-line pb-6">
          <button type="button" onClick={() => setCategory('')} className={`border px-3 py-1.5 text-[12px] ${!category ? 'border-ink bg-ink text-bone' : 'border-line text-steel hover:border-ink'}`}>
            {t('common.all')}
          </button>
          {(data?.categories ?? []).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(category === item ? '' : item)}
              className={`border px-3 py-1.5 text-[12px] ${category === item ? 'border-ink bg-ink text-bone' : 'border-line text-steel hover:border-ink'}`}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <Loader label={t('common.loading')} />
        ) : error ? (
          <ErrorPanel message={error.message} onRetry={reload} />
        ) : (
          <>
            {featured ? (
              <div className="mt-10">
                <ArticleCard article={featured} featured />
              </div>
            ) : null}
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article) => (
                <ArticleCard key={article.id} article={article} />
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
        <h2 key={index} className="font-display mt-10 text-[clamp(22px,3vw,30px)] text-ink">
          {trimmed.replace('## ', '')}
        </h2>
      )
    }
    return (
      <p key={index} className="mt-5 text-[16px] leading-[1.75] text-ink/85">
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
    return (
      <Container className="pt-28">
        <Loader label={t('common.loading')} />
      </Container>
    )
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
      <Container className="max-w-[980px] py-10 sm:py-14">
        <Link to="/blog" className="inline-flex items-center gap-1 text-[12px] text-steel hover:text-ink">
          <ArrowLeft className="size-3.5 rtl:rotate-180" /> {t('blog.title')}
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{article.category}</Badge>
          {article.premium ? <Badge tone="premium">{t('common.premium')}</Badge> : null}
          <span className="label">{article.read_time} min</span>
        </div>
        <h1 className="font-display mt-5 text-balance text-[clamp(34px,5.4vw,60px)]">{article.title}</h1>
        <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-steel">{article.excerpt}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-line py-4 text-[12px] text-steel">
          <span className="font-medium text-ink">{article.author}</span>
          <span>·</span>
          <span>{formatDate(article.published_at, locale)}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" /> {article.read_time} min
          </span>
        </div>
        <CoverImage src={article.image_url} alt={article.title} seed={article.slug} label={article.category} className="mt-8 aspect-[16/8] w-full border border-line" />

        {locked ? (
          <div className="mt-10 border border-line bg-paper p-8 text-center">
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
          <div className="prose-sthenos mt-8 max-w-[720px]">{renderContent(article.content)}</div>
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
