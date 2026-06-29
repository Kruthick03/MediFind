// ================================================
// MEDIFIND THEME UTILITIES
// File: src/hooks/useTheme.js
// ================================================

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_TO_THEME = [
  { match: (p) => p.startsWith('/admin'), theme: 'admin' },
  { match: (p) => p.startsWith('/pharmacy'), theme: 'tracking' },
  { match: (p) => p.startsWith('/customer/login') || p === '/login' || p.startsWith('/auth') || p.startsWith('/register') || p.startsWith('/forgot-password'), theme: 'login' },
  { match: (p) => p.startsWith('/emergency'), theme: 'emergency' },
  { match: (p) => p.startsWith('/nearby-pharmacies') || p.startsWith('/customer/pharmacies') || p.startsWith('/pharmacies'), theme: 'pharmacies' },
  { match: (p) => p.startsWith('/medicine') || p.startsWith('/customer/medicine'), theme: 'details' },
  { match: (p) => p.startsWith('/customer/tracking') || p.startsWith('/tracking') || p.startsWith('/order-tracking'), theme: 'tracking' },
  { match: (p) => p.startsWith('/customer/profile') || p.startsWith('/customer/settings') || p.startsWith('/profile') || p.startsWith('/settings'), theme: 'profile' },
  { match: (p) => p.startsWith('/customer/dashboard') || p === '/dashboard' || p.startsWith('/home'), theme: 'home' },
  { match: (p) => p === '/' || p.startsWith('/search') || p.startsWith('/about') || p.startsWith('/contact') || p.startsWith('/faq') || p.startsWith('/doctors'), theme: 'home' },
];

export const getThemeForRoute = (pathname) => {
  for (const { match, theme } of ROUTE_TO_THEME) {
    if (match(pathname)) return theme;
  }
  return 'home';
};

export const applyTheme = (themeName) => {
  const body = document.body;
  body.removeAttribute('data-theme');
  body.removeAttribute('data-page');

  if (themeName && themeName !== 'home') {
    body.setAttribute('data-theme', themeName);
  }
  body.setAttribute('data-page', themeName || 'home');
};

export const useTheme = () => {
  const location = useLocation();

  useEffect(() => {
    applyTheme(getThemeForRoute(location.pathname));
  }, [location.pathname]);
};

export const changeTheme = (themeName) => {
  if (!themeName) return;
  applyTheme(themeName);
};

export const THEMES = {
  LOGIN: 'login',
  HOME: 'home',
  PHARMACIES: 'pharmacies',
  EMERGENCY: 'emergency',
  DETAILS: 'details',
  TRACKING: 'tracking',
  PROFILE: 'profile',
  ADMIN: 'admin',
};

export const CSS_VARIABLES = {
  bgPrimary: 'var(--theme-bg-primary)',
  bgGradient: 'var(--theme-bg-gradient)',
  primary: 'var(--theme-primary)',
  secondary: 'var(--theme-secondary)',
  accent: 'var(--theme-accent)',
  textPrimary: 'var(--theme-text-primary)',
  textSecondary: 'var(--theme-text-secondary)',
  textLight: 'var(--theme-text-light)',
  glassBg: 'var(--theme-glass-bg)',
  glassBorder: 'var(--theme-glass-border)',
  shadow: 'var(--theme-shadow)',
};
