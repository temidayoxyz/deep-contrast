import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { darkPalette, lightPalette } from '../src/palette.ts'
import { TOKEN_OVERRIDES } from '../src/tokens.ts'
import { en, zh } from '../src/client/locales.ts'

/** WCAG relative luminance for opaque #rrggbb values. */
function luminance(hex) {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim())
  assert.ok(match, `expected opaque hex colour, got ${hex}`)
  const n = Number.parseInt(match[1], 16)
  const channel = (v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

function contrast(fg, bg) {
  const a = luminance(fg)
  const b = luminance(bg)
  const [hi, lo] = a > b ? [a, b] : [b, a]
  return (hi + 0.05) / (lo + 0.05)
}

const COLOR_RE = /^(#[0-9a-f]{6}(?:[0-9a-f]{2})?|rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*(?:0|1|0?\.\d+)\s*\))$/i

describe('palette shape', () => {
  test('light and dark palettes expose identical roles', () => {
    assert.deepEqual(Object.keys(lightPalette).sort(), Object.keys(darkPalette).sort())
  })

  test('every value is a parseable CSS colour', () => {
    for (const [mode, palette] of [['light', lightPalette], ['dark', darkPalette]]) {
      for (const [role, value] of Object.entries(palette)) {
        assert.match(value, COLOR_RE, `${mode}.${role} = ${value}`)
      }
    }
  })
})

describe('documented contrast commitments', () => {
  for (const [mode, palette] of [['light', lightPalette], ['dark', darkPalette]]) {
    test(`${mode}: primary text ≥15:1 and secondary ≥8:1 on the base`, () => {
      assert.ok(contrast(palette.textPrimary, palette.bgBase) >= 15, `textPrimary ${contrast(palette.textPrimary, palette.bgBase).toFixed(2)}`)
      assert.ok(contrast(palette.textSecondary, palette.bgBase) >= 8, `textSecondary ${contrast(palette.textSecondary, palette.bgBase).toFixed(2)}`)
    })

    test(`${mode}: reading text ≥4.5:1 on every surface it renders on`, () => {
      const surfaces = ['bgBase', 'bgLayer1', 'bgLayer2', 'bgLayer3', 'codeBlock', 'sidebarFill', 'bubble', 'inputSubtle']
      for (const fg of ['textPrimary', 'textSecondary']) {
        for (const bg of surfaces) {
          assert.ok(contrast(palette[fg], palette[bg]) >= 4.5, `${fg} on ${bg}`)
        }
      }
      for (const fg of ['textTertiary', 'textCaption', 'link', 'error', 'success', 'warn']) {
        for (const bg of ['bgBase', 'bgLayer2', 'codeBlock']) {
          assert.ok(contrast(palette[fg], palette[bg]) >= 4.5, `${fg} on ${bg}: ${contrast(palette[fg], palette[bg]).toFixed(2)}`)
        }
      }
    })

    test(`${mode}: syntax tokens ≥4.5:1 on the code block`, () => {
      const syntax = [
        'syntaxConstant', 'syntaxString', 'syntaxComment', 'syntaxKeyword', 'syntaxParameter',
        'syntaxFunction', 'syntaxStringExpression', 'syntaxPunctuation', 'syntaxLink',
      ]
      for (const fg of syntax) {
        assert.ok(contrast(palette[fg], palette.codeBlock) >= 4.5, `${fg}: ${contrast(palette[fg], palette.codeBlock).toFixed(2)}`)
      }
    })

    test(`${mode}: text on accent fills ≥4.5:1`, () => {
      for (const bg of ['accent', 'accentHover', 'buttonInfo', 'buttonInfoHover']) {
        assert.ok(
          contrast(palette.textOnAccent, palette[bg]) >= 4.5,
          `textOnAccent on ${bg}: ${contrast(palette.textOnAccent, palette[bg]).toFixed(2)}`,
        )
      }
    })

    test(`${mode}: inverted and tinted text pairs ≥4.5:1`, () => {
      assert.ok(contrast(palette.textInverted, palette.buttonContrast) >= 4.5)
      assert.ok(contrast(palette.textBlueTinted, palette.bubbleHighlight) >= 4.5)
      assert.ok(contrast(palette.warnLabel, palette.warnTint) >= 4.5)
      assert.ok(contrast(palette.textDimmedFill, palette.buttonContrast) >= 4.5)
    })
  }
})

describe('token overrides', () => {
  test('every override carries both palette values in --dsw/--shiki naming', () => {
    const entries = Object.entries(TOKEN_OVERRIDES)
    assert.ok(entries.length >= 90, `expected ≥90 tokens, got ${entries.length}`)
    for (const [name, modes] of entries) {
      assert.match(name, /^--(dsw-alias|dsw-specific|shiki-token)-[a-z0-9-]+$/, name)
      assert.equal(typeof modes.light, 'string', name)
      assert.equal(typeof modes.dark, 'string', name)
      assert.ok(modes.light.length > 0 && modes.dark.length > 0, name)
    }
  })

  test('spot-check role wiring against the palettes', () => {
    assert.deepEqual(TOKEN_OVERRIDES['--dsw-alias-label-primary'], {
      light: lightPalette.textPrimary,
      dark: darkPalette.textPrimary,
    })
    assert.deepEqual(TOKEN_OVERRIDES['--dsw-alias-bg-base'], {
      light: lightPalette.bgBase,
      dark: darkPalette.bgBase,
    })
    assert.deepEqual(TOKEN_OVERRIDES['--dsw-alias-brand-primary'], {
      light: lightPalette.accent,
      dark: darkPalette.accent,
    })
    assert.deepEqual(TOKEN_OVERRIDES['--dsw-alias-state-idle-primary'], {
      light: lightPalette.stateIdle,
      dark: darkPalette.stateIdle,
    })
  })
})

describe('locales', () => {
  test('zh and en are key-identical with non-empty copy', () => {
    assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort())
    for (const value of Object.values(en)) {
      assert.equal(typeof value, 'string')
      assert.ok(value.length > 0)
    }
  })
})
