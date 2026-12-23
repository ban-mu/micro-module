import http from './http'

export function fetchOverview() {
  return http.get('/overview')
}

export function fetchFunds(params = {}) {
  return http.get('/funds', { params })
}

export function fetchActivities(params = {}) {
  return http.get('/activities', { params })
}

export function fetchActivity(id) {
  return http.get(`/activities/${id}`)
}

export function sendChat(question) {
  return http.post('/chat', { question })
}
