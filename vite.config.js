import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { profile, links, telephone, byId } from './src/profile.js'

function metadata() {
  const { name, role, location, siteUrl, bio, email } = profile
  const title = [name, role].filter(Boolean).join(' — ')
  const absolute = (path) => (siteUrl ? new URL(path, siteUrl).href : path)
  const image = absolute('/social.png')
  const organization = byId
    .get('experience')
    ?.data.find((job) => job.end === 'present')?.organization
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    jobTitle: role,
    description: bio,
    ...(location && { homeLocation: { '@type': 'Place', name: location } }),
    ...(email && { email }),
    ...(telephone && { telephone }),
    ...(organization && { worksFor: { '@type': 'Organization', name: organization } }),
    ...(siteUrl && { url: siteUrl, image }),
    sameAs: links.map((link) => link.url),
  }
  return {
    name: 'profile-metadata',
    transformIndexHtml() {
      const meta = {
        description: bio,
        'og:type': 'profile',
        'og:title': title,
        'og:description': bio,
        'og:image': image,
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': title + ' · Interactive desk',
        'twitter:card': 'summary_large_image',
        'twitter:title': title,
        'twitter:description': bio,
        'twitter:image': image,
        ...(siteUrl && { 'og:url': siteUrl }),
      }
      return [
        { tag: 'title', children: title },
        ...Object.entries(meta).map(([field, content]) => ({
          tag: 'meta',
          attrs: { [field.startsWith('og:') ? 'property' : 'name']: field, content },
        })),
        ...(siteUrl ? [{ tag: 'link', attrs: { rel: 'canonical', href: siteUrl } }] : []),
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          children: JSON.stringify(person).replaceAll('<', '\\u003c'),
        },
      ].map((tag) => ({ ...tag, injectTo: 'head' }))
    },
    generateBundle() {
      if (!siteUrl) return
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
          siteUrl +
          '</loc></url></urlset>',
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: 'User-agent: *\nAllow: /\n\nSitemap: ' + absolute('/sitemap.xml') + '\n',
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), metadata()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/three.core')) return 'three-core'
          if (id.includes('/node_modules/three/')) return 'three'
        },
      },
    },
  },
})
