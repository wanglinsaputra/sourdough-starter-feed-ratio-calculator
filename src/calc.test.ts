import { describe, expect, it } from 'vitest'
import { calcFeed } from './calc'

describe('calcFeed', () => {
  it('scales up: keep all starter, discard 0', () => {
    // 50g starter -> 500g total at 100%: flour 225, water 225
    expect(calcFeed({ current: 50, hydration: 100, total: 500 })).toEqual({
      ok: true, flour: 225, water: 225, discard: 0,
    })
  })

  it('target below current: discard surplus, no feeding', () => {
    // 100g starter, target 50g at 100%: keep 50, add 0/0, discard 50
    expect(calcFeed({ current: 100, hydration: 100, total: 50 })).toEqual({
      ok: true, flour: 0, water: 0, discard: 50,
    })
  })

  it('low hydration: keep all, add only flour-side deficit', () => {
    // 100g starter, target 150g at 50%: f=100, w=50; keep 100 -> flour 50, water 0
    expect(calcFeed({ current: 100, hydration: 50, total: 150 })).toEqual({
      ok: true, flour: 50, water: 0, discard: 0,
    })
  })

  it('high hydration: keep all, add only water', () => {
    // 100g starter, target 200g at 150%: f=80, w=120; keep 100 -> flour 30, water 70
    expect(calcFeed({ current: 100, hydration: 150, total: 200 })).toEqual({
      ok: true, flour: 30, water: 70, discard: 0,
    })
  })

  it('jar adds up exactly to target total', () => {
    const r = calcFeed({ current: 37, hydration: 75, total: 480 })
    expect(37 - r.discard + r.flour + r.water).toBeCloseTo(480, 6)
  })

  it('preset 1:1:1 math: current c, total 3c, hydration 100', () => {
    const r = calcFeed({ current: 40, hydration: 100, total: 120 })
    expect(r).toEqual({ ok: true, flour: 40, water: 40, discard: 0 })
  })

  it('preset 1:5:5 math: current c, total 11c, hydration 100', () => {
    const r = calcFeed({ current: 10, hydration: 100, total: 110 })
    expect(r).toEqual({ ok: true, flour: 50, water: 50, discard: 0 })
  })

  it('rounds to one decimal', () => {
    const r = calcFeed({ current: 33, hydration: 100, total: 100 })
    // f=w=50, keep=33 -> 50 - 16.5 = 33.5 each
    expect(r.flour).toBe(33.5)
    expect(r.water).toBe(33.5)
  })

  it('rejects invalid input', () => {
    for (const bad of [
      { current: NaN, hydration: 100, total: 500 },
      { current: -5, hydration: 100, total: 500 },
      { current: 50, hydration: 0, total: 500 },
      { current: 50, hydration: -10, total: 500 },
      { current: 50, hydration: 100, total: 0 },
      { current: 50, hydration: 100, total: NaN },
    ]) {
      expect(calcFeed(bad).ok).toBe(false)
    }
  })

  it('empty starter starts from scratch', () => {
    expect(calcFeed({ current: 0, hydration: 100, total: 300 })).toEqual({
      ok: true, flour: 150, water: 150, discard: 0,
    })
  })
})
