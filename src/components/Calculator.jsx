import React, { useCallback, useEffect, useRef, useState } from 'react'
import KeyButton from './KeyButton.jsx'
import HistoryPanel from './HistoryPanel.jsx'
import { addCalculation, getHistory } from '../api/calculation.js'

const KEYS = [
  '7','8','9','/',
  '4','5','6','*',
  '1','2','3','-',
  '0','.','=','+',
]

// Safe-ish evaluator: only digits/operators/parentheses allowed
function evaluateExpression(expr) {
  const allowed = /^[0-9+\-*/().\s]+$/
  if (!allowed.test(expr)) throw new Error('Invalid characters')
  if (/([+\-*/])\1+/.test(expr)) throw new Error('Invalid operator sequence')

  // Evaluate
  const fn = new Function(`return (${expr})`)
  const val = fn()
  if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) {
    throw new Error('Invalid result')
  }
  return val
}

export default function Calculator() {
  const [display, setDisplay] = useState('')
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const append = useCallback((token) => setDisplay((d) => d + token), [])
  const clear = useCallback(() => { setDisplay(''); setError('') }, [])

  const solve = useCallback(async () => {
    setError('')
    try {
      const result = evaluateExpression(display)
      setDisplay(String(result))

      // Save to API (non-blocking history refresh)
      try {
        await addCalculation({ expression: display, result: String(result) })
        getHistory().then(setHistory).catch(() => {})
      } catch (e) {
        console.warn('Save failed:', e?.message)
      }
    } catch (e) {
      setError(e?.message || 'Invalid expression')
    }
  }, [display])

  const loadHistory = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const data = await getHistory()
      setHistory(Array.isArray(data) ? data : [])
    } catch {
      setError('Failed to load history')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadHistory().catch(() => {}) }, [loadHistory])

  const onKey = useCallback((label) => {
    if (label === '=') return solve()
    append(label)
  }, [solve, append])

  const onKeyDown = useCallback((e) => {
    const map = {
      'Enter': '=',
      '=': '=',
      '+': '+', '-': '-', '*': '*', '/': '/',
      '.': '.', '(': '(', ')': ')'
    }
    if (/[0-9]/.test(e.key)) append(e.key)
    else if (map[e.key]) {
      if (map[e.key] === '=') solve()
      else append(map[e.key])
    } else if (e.key === 'Backspace') {
      setDisplay((d) => d.slice(0, -1))
    } else if (e.key.toLowerCase() === 'c' && (e.ctrlKey || e.metaKey)) {
      clear()
    }
  }, [append, solve, clear])

  useEffect(() => { inputRef.current?.focus() }, [])

  return (
    <div className="container">
      <div className="card" role="application" aria-label="Calculator">
        <div className="header">
          <h1 className="title">Web Calculator</h1>
          <div className="row">
            <button className="btn danger" onClick={clear} title="Clear (Ctrl/Cmd + C)">C</button>
            <button className="btn" onClick={loadHistory} disabled={loading}>
              {loading ? 'Loading…' : 'History'}
            </button>
          </div>
        </div>

        <input
          ref={inputRef}
          className="input"
          type="text"
          value={display}
          onChange={(e) => setDisplay(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type or use the keys"
          aria-label="Expression input"
        />

        <div className="grid" aria-label="Calculator keys">
          {KEYS.map((k) => (
            <KeyButton
              key={k}
              label={k}
              className={k === '=' ? 'primary' : ''}
              onClick={onKey}
            />
          ))}
        </div>

        {error && (
          <div style={{ color: 'var(--danger)', marginTop: 8, fontWeight: 600 }} role="alert">
            {error}
          </div>
        )}
      </div>

      <HistoryPanel items={history} />
    </div>
  )
}
