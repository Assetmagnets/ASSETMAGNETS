/*
// BACKEND CODE - NOT SUPPORTED IN BROWSER
// This file contains Node.js specific code (pg) that cannot run in the client.
// It has been commented out to prevent build errors.

import { Pool } from 'pg';

// ... (rest of the file content commented out)
*/
export const testConnection = async () => { console.warn('Database not available in browser'); return false; };
export const query = async () => { console.warn('Database not available in browser'); return { rows: [] }; };
export const initializeDatabase = async () => { console.warn('Database not available in browser'); return false; };
export const userDb = { create: async () => null, findByEmail: async () => null, findById: async () => null, update: async () => null };
export const courseDb = { getAll: async () => [], getById: async () => null, create: async () => null };
export const jobDb = { getAll: async () => [], getById: async () => null, create: async () => null };
const pool = { connect: async () => ({ query: async () => ({ rows: [] }), release: () => { } }) };
export default pool;

