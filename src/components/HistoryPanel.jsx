import React from 'react'

export default function HistoryPanel({ items = [] }) {
  if (!items?.length) return null

  return (
    <div className="history" role="region" aria-label="Calculation history">
      <h3>History</h3>
      <div className="history-list">
        {items.map((x, i) => (
          <div key={i} className="history-item">
            {(x.expression ?? '').toString()} = {(x.result ?? '').toString()}
          </div>
        ))}
      </div>
    </div>
  )
}
