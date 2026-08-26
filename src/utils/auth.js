/**
 * auth.js — Frontend authentication
 * Primary: Backend API (Express + MongoDB)
 * Fallback: localStorage (when backend is offline)
 */

import { api, setToken, clearToken, getToken } from './api';

const USER_KEY = 'campushub_current_user';
const USERS_KEY = 'campushub_users';

// ─── Cache helpers ────────────────────────────────────────────────────────────
export function getCurrentUser() {
  try {
    const v = localStorage.getItem(USER_KEY);
    return v ? JSON.parse(v) : null;
  } catch { return null; }
}

function cacheUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearUser() {
  localStorage.removeItem(USER_KEY);
}

export function isAuthenticated() {
  return !!getCurrentUser();
}

export function isOrganizer() {
  return getCurrentUser()?.role === 'organizer';
}

// ─── localStorage helpers (fallback) ─────────────────────────────────────────
function getAllUsersLocal() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch { return []; }
}
function saveUsersLocal(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// ─── Preset Accounts (always initialized) ────────────────────────────────────
function ensurePresetAccounts() {
  const users = getAllUsersLocal();
  const presets = [
    {
      id: 'organizer-krishna-001',
      name: 'Krishna (Organizer)',
      email: 'krishna123@gmail.com',
      password: '442006',
      role: 'organizer',
      studentId: '',
      department: 'Campus Event Management',
      year: '',
    },
    {
      id: 'student-demo-001',
      name: 'Krishna Kumar',
      email: 'student@demo.com',
      password: 'demo123',
      role: 'student',
      studentId: 'CH2026ST1027',
      department: 'Computer Science & Engineering',
      year: '3rd Year',
    },
    {
      id: 'organizer-demo-001',
      name: 'Dr. Priya Sharma',
      email: 'organizer@demo.com',
      password: 'demo123',
      role: 'organizer',
      studentId: '',
      department: 'Event Management',
      year: '',
    },
  ];

  let changed = false;
  for (const preset of presets) {
    const existingIdx = users.findIndex((u) => u.email.toLowerCase() === preset.email.toLowerCase());
    if (existingIdx === -1) {
      users.push(preset);
      changed = true;
    } else if (users[existingIdx].password !== preset.password) {
      users[existingIdx].password = preset.password;
      changed = true;
    }
  }
  if (changed) saveUsersLocal(users);
}

// Initialize on script load
ensurePresetAccounts();

// ─── Register ─────────────────────────────────────────────────────────────────
export async function registerUser({ name, email, password, role, studentId, department, year }) {
  // Try backend first
  try {
    const data = await api.post('/auth/register', { name, email, password, role, studentId, department, year });
    setToken(data.token);
    cacheUser(data.user);
    return { success: true, user: data.user };
  } catch (err) {
    const isNetworkError = err.message === 'Failed to fetch' || err.message.includes('fetch');
    if (!isNetworkError) return { success: false, error: err.message };

    const users = getAllUsersLocal();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser = {
      id: 'USR-' + Date.now(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role,
      studentId: studentId?.trim() || '',
      department: department?.trim() || '',
      year: year || '',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveUsersLocal(users);
    setToken('local-token-' + newUser.id);
    cacheUser(newUser);
    return { success: true, user: newUser };
  }
}

// ─── Login ────────────────────────────────────────────────────────────────────
export async function loginUser({ email, password, role }) {
  // Try backend first
  try {
    const data = await api.post('/auth/login', { email, password, role });
    setToken(data.token);
    cacheUser(data.user);
    return { success: true, user: data.user };
  } catch (err) {
    const isNetworkError = err.message === 'Failed to fetch' || err.message.includes('fetch');
    if (!isNetworkError) return { success: false, error: err.message };

    ensurePresetAccounts();
    const users = getAllUsersLocal();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());

    if (!user) return { success: false, error: 'No account found with this email.' };
    if (user.password !== password) return { success: false, error: 'Incorrect password. Please try again.' };
    if (user.role !== role) {
      return {
        success: false,
        error: `This is a ${user.role === 'student' ? 'Student' : 'Organizer'} account. Please switch the role tab.`,
      };
    }

    setToken('local-token-' + user.id);
    cacheUser(user);
    return { success: true, user };
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────────
export function logoutUser() {
  clearToken();
  clearUser();
}

// ─── Update profile ───────────────────────────────────────────────────────────
export async function updateProfile(updates) {
  try {
    const data = await api.patch('/auth/me', updates);
    cacheUser(data.user);
    return { success: true, user: data.user };
  } catch (err) {
    const isNetworkError = err.message === 'Failed to fetch' || err.message.includes('fetch');
    if (!isNetworkError) return { success: false, error: err.message };

    const current = getCurrentUser();
    if (!current) return { success: false, error: 'Not logged in.' };
    const updated = { ...current, ...updates };
    cacheUser(updated);

    const users = getAllUsersLocal();
    const idx = users.findIndex((u) => u.id === current.id);
    if (idx >= 0) { users[idx] = updated; saveUsersLocal(users); }

    return { success: true, user: updated };
  }
}

export async function refreshCurrentUser() {
  try {
    const data = await api.get('/auth/me');
    cacheUser(data.user);
    return data.user;
  } catch {
    return getCurrentUser();
  }
}

export function getAllUsers() { return getAllUsersLocal(); }
