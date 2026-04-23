const rawApiBaseUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'https://api.vayupos.com'

export const API_BASE_URL = rawApiBaseUrl.replace(/\/$/, '')
