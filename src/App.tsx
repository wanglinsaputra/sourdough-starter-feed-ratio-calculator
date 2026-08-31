import { useState } from 'react'
import { calcFeed } from './calc'
import './App.css'

const PRESETS = [
  { label: '1 : 1 : 1', ratio: 1 },
  { label: '1 : 2 : 2', ratio: 2 },
  { label: '1 : 5 : 5', ratio: 5 },
] as const

export default function App() {
  const [current, setCurrent] = useState('50')
  const [hydration, setHydration] = useState('100')
  const [total, setTotal] = useState('150')

  const result = calcFeed({
    current: parseFloat(current),
    hydration: parseFloat(hydration),
    total: parseFloat(total),
  })

  const applyPreset = (ratio: number) => {
    const c = parseFloat(current)
    setHydration('100')
    setTotal(String((c > 0 ? c : 50) * (1 + 2 * ratio)))
  }

  const fmt = (n: number) =>
    result.ok ? n.toLocaleString('en-US', { maximumFractionDigits: 1 }) : null

  const rows = [
    { id: 'flour', label: 'Add Flour', value: result.ok ? fmt(result.flour) : null },
    { id: 'water', label: 'Add Water', value: result.ok ? fmt(result.water) : null },
    { id: 'discard', label: 'Discard', value: result.ok ? fmt(result.discard) : null },
  ]

  return (
    <div className="app">
      <header>
        <h1>Sourdough Starter Feed Calculator</h1>
        <p className="subtitle">
          Enter your starter weight, target hydration and total weight — get exact
          grams to add, plus discard.
        </p>
      </header>

      <main className="card">
        <form aria-label="Feeding inputs" onSubmit={(e) => e.preventDefault()}>
          <fieldset>
            <legend>Common ratios</legend>
            <div className="presets">
              {PRESETS.map((p) => (
                <button
                  key={p.ratio}
                  type="button"
                  onClick={() => applyPreset(p.ratio)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <p className="hint">1 : r : r — starter : flour : water (100% hydration)</p>
          </fieldset>

          <div className="inputs">
            <div className="field">
              <label htmlFor="current">
                Current starter <span className="unit">(g)</span>
              </label>
              <input
                id="current"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="hydration">
                Desired hydration <span className="unit">(%)</span>
              </label>
              <input
                id="hydration"
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                value={hydration}
                onChange={(e) => setHydration(e.target.value)}
              />
              <p className="hint">100% = equal parts flour and water</p>
            </div>

            <div className="field">
              <label htmlFor="total">
                Total weight after feeding <span className="unit">(g)</span>
              </label>
              <input
                id="total"
                type="number"
                inputMode="decimal"
                min="0.1"
                step="any"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
              />
            </div>
          </div>
        </form>

        <section className="results" aria-label="Results">
          {rows.map((row) => (
            <p key={row.id}>
              <span className="label">{row.label}</span>
              {row.value === null ? (
                <span className="value dash" aria-live="off">—</span>
              ) : (
                <output className="value" htmlFor={`current hydration total`}>
                  {row.value}
                  <small>g</small>
                </output>
              )}
            </p>
          ))}
        </section>

        <p className="footnote">
          Your starter is assumed to be 100% hydration. The jar keeps as much
          existing starter as possible; anything beyond that is discard.
        </p>
      </main>

      <footer>
        <p>Built for bakers — measurements in grams.</p>
      </footer>
    </div>
  )
}
