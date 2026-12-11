import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()

describe('PWA', () => {
  it('el manifiesto declara lo necesario para instalarse', () => {
    const manifest = JSON.parse(readFileSync(resolve(root, 'public/manifest.webmanifest'), 'utf8'))
    expect(manifest.name).toBeTruthy()
    expect(manifest.short_name).toBeTruthy()
    expect(manifest.start_url).toBe('/')
    expect(manifest.scope).toBe('/')
    expect(manifest.display).toBe('standalone')
    expect(manifest.theme_color).toMatch(/^#[0-9a-f]{6}$/i)
    const purposes = manifest.icons.map((icon: { purpose: string }) => icon.purpose)
    expect(purposes).toContain('any')
    expect(purposes).toContain('maskable')
    const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes)
    expect(sizes).toContain('192x192')
    expect(sizes).toContain('512x512')
  })

  it('el service worker nunca cachea respuestas de la API', () => {
    const source = readFileSync(resolve(root, 'public/sw.js'), 'utf8')
    // La lista de rutas privadas debe cubrir la API antes de cualquier cache.put.
    expect(source).toMatch(/isPrivate/)
    expect(source).toMatch(/pathname\.startsWith\('\/api\/'\)/)
    expect(source).toMatch(/startsWith\('\/admin\/'\)/)
    // Todo put pasa por la comprobación previa: no hay put sobre request de API.
    expect(source).not.toMatch(/cache\.put\([^)]*api/i)
  })

  it('el registro del service worker queda fuera de desarrollo', () => {
    const main = readFileSync(resolve(root, 'src/main.tsx'), 'utf8')
    expect(main).toContain("import.meta.env.PROD")
    expect(main).toMatch(/navigator\.serviceWorker\.register\('\/sw\.js'\)/)
  })
})
