export interface FeedInputs {
  current: number
  hydration: number
  total: number
}

export interface FeedResult {
  ok: boolean
  flour: number
  water: number
  discard: number
}

const r1 = (n: number) => Math.round(n * 10) / 10

/**
 * Starter is assumed to be 100% hydration (equal flour and water).
 * Final mix: flour f = T/(1+h), water w = T*h/(1+h) where h = hydration/100.
 * Keep as much existing starter as possible: S = min(current, 2f, 2w).
 * discard = current - S; flour add = f - S/2; water add = w - S/2.
 */
export function calcFeed({ current, hydration, total }: FeedInputs): FeedResult {
  if (
    !Number.isFinite(current) || current < 0 ||
    !Number.isFinite(hydration) || hydration <= 0 ||
    !Number.isFinite(total) || total <= 0
  ) {
    return { ok: false, flour: 0, water: 0, discard: 0 }
  }

  const h = hydration / 100
  const f = total / (1 + h)
  const w = (total * h) / (1 + h)

  const keep = Math.min(current, 2 * f, 2 * w)
  const discard = current - keep

  return {
    ok: true,
    flour: r1(f - keep / 2),
    water: r1(w - keep / 2),
    discard: r1(discard),
  }
}
