const API_BASE = '/api';

async function fetchAPI(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }

  return response.json();
}

export async function fetchMetrics(filters = {}) {
  const params = new URLSearchParams(filters);
  return fetchAPI(`/metrics?${params}`);
}

export async function fetchDMLogs(filters = {}) {
  const params = new URLSearchParams(filters);
  return fetchAPI(`/dm-logs?${params}`);
}

export async function fetchAnalysis(filters = {}) {
  const params = new URLSearchParams(filters);
  return fetchAPI(`/message-analysis?${params}`);
}

export async function createDMLog(data) {
  return fetchAPI('/dm-logs', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateDMLog(id, data) {
  return fetchAPI(`/dm-logs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}
