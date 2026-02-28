// src/config.ts
// In production on Vercel, use relative paths. In development, Vite proxy handles /api requests.
export const API_BASE_URL = import.meta.env.VITE_API_URL || "";