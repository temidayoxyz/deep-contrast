import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'

const readJson = (relative) => JSON.parse(readFileSync(new URL(relative, import.meta.url), 'utf8'))

describe('package manifest', () => {
  const pkg = readJson('../package.json')

  test('declares the host generation it is built against', () => {
    assert.match(pkg.engines?.dsh ?? '', /^\^0\.3\.0/, 'engines.dsh must pin the current harness generation')
  })

  test('icon export resolves to a complete explicit-colour SVG', () => {
    assert.equal(pkg.exports['./icon'], './icon.svg')
    assert.ok(pkg.files.includes('icon.svg'))
    const svg = readFileSync(new URL('../icon.svg', import.meta.url), 'utf8')
    assert.ok(svg.trim().endsWith('</svg>'))
    assert.doesNotMatch(svg, /currentColor/i)
  })

  test('bundle patch, license, and entry points exist', () => {
    assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml')
    assert.ok(existsSync(new URL('../cordis.patch.yml', import.meta.url)))
    assert.equal(pkg.license, 'MIT')
    assert.ok(pkg.files.includes('LICENSE'))
    assert.ok(existsSync(new URL('../LICENSE', import.meta.url)))
    assert.equal(pkg.main, 'lib/index.js')
    assert.equal(pkg.exports['.'], './lib/index.js')
    assert.equal(pkg.exports['./client'], './lib/client/index.js')
  })

  test('bundle meta and detail document are present and shipped', () => {
    const locale = readJson('../locale/en.json')
    assert.equal(locale.meta.title, 'Deep Contrast')
    assert.ok(locale.meta.description.length > 40)
    assert.equal(locale.meta.detail, 'docs/DETAIL.md')
    assert.ok(existsSync(new URL('../docs/DETAIL.md', import.meta.url)))
    assert.ok(pkg.files.includes('locale/en.json'))
    assert.ok(pkg.files.includes('docs/DETAIL.md'))
  })

  test('checker scripts are wired', () => {
    for (const script of ['build', 'typecheck', 'test']) {
      assert.equal(typeof pkg.scripts?.[script], 'string', script)
    }
  })
})
