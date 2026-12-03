'use client';

const THEME_KEY = 'smart_waste_theme';
const ACCENT_KEY = 'smart_waste_accent';

export const DEFAULT_ACCENT = '#1d7347';

export const ACCENTS = [
  { id: 'forest', label: 'Forest Green', hex: '#1d7347' },
  { id: 'teal', label: 'Ocean Teal', hex: '#0f766e' },
  { id: 'indigo', label: 'Deep Indigo', hex: '#3b5bdb' },
  { id: 'amber', label: 'Warm Amber', hex: '#b45309' },
  { id: 'rose', label: 'Berry Rose', hex: '#be123c' },
];

export function getStoredTheme() {
  if (typeof window === 'undefined') return 'light';
  const val = localStorage.getItem(THEME_KEY);
  return val === 'dark' ? 'dark' : 'light';
}

export function setStoredTheme(theme) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
  window.dispatchEvent(new CustomEvent('smart-waste-theme', { detail: theme }));
}

export function getStoredAccent() {
  if (typeof window === 'undefined') return DEFAULT_ACCENT;
  return localStorage.getItem(ACCENT_KEY) || DEFAULT_ACCENT;
}

export function setStoredAccent(hex) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCENT_KEY, hex);
  window.dispatchEvent(new CustomEvent('smart-waste-accent', { detail: hex }));
}
