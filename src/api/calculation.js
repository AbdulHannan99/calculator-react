import api from './http'

// GET: /api/calculation/history
export async function getHistory() {
  const res = await api.get('/api/calculation/history')
  return res.data
}

// POST: /api/calculation  (expects { expression, result })
export async function addCalculation(payload) {
  const res = await api.post('/api/calculation', payload)
  return res.data // { Id }
}
