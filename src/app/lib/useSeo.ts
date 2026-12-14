import { useEffect } from 'react'

type Seo = {
  title: string
  description: string
  image?: string
  type?: 'website' | 'article'
  path?: string
}

function meta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

export function useSeo({ title, description, image = '/images/sthenos/hero.jpg', type = 'website', path }: Seo) {
  useEffect(() => {
    document.title = `${title} · STHENOS`
    meta('name', 'description', description)
    meta('property', 'og:title', `${title} · STHENOS`)
    meta('property', 'og:description', description)
    meta('property', 'og:type', type)
    meta('property', 'og:site_name', 'STHENOS')
    meta('property', 'og:image', image)
    meta('name', 'twitter:card', 'summary_large_image')
    meta('name', 'twitter:title', `${title} · STHENOS`)
    meta('name', 'twitter:description', description)
    meta('name', 'twitter:image', image)

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `${window.location.origin}${path ?? window.location.pathname}`
  }, [title, description, image, type, path])
}
