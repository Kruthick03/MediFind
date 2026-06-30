import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';

const AuthContext = createContext(null);

// ── JWT helpers ──────────────────────────────────────────────────────────────
const parseJwtPayload = (token) => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
};

const isTokenExpired = (token) => {
  const payload = parseJwtPayload(token);
  if (!payload || !payload.exp) return true;
  // exp is Unix epoch seconds; 30s grace buffer
  return Date.now() / 1000 > payload.exp - 30;
};
// ─────────────────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }) => {
  /**
   * isLoading = true while we validate the stored JWT session.
   * ALL routing is blocked (via AuthLoadingScreen) until this flips to false.
   * This guarantees zero auth flicker on startup.
   */
  const [isLoading, setIsLoading] = useState(true);
  const [user,      setUser]      = useState(null);
  const [token,     setToken]     = useState(null);

  // ── Boot-time session validation ─────────────────────────────────────────
  useEffect(() => {
    const validateSession = async () => {
      const storedToken = sessionStorage.getItem('medifind_token');
      const storedUser  = sessionStorage.getItem('medifind_user');

      if (!storedToken || !storedUser) {
        setIsLoading(false);
        return;
      }

      // Step 1: Check if the token is expired by decoding exp claim
      if (isTokenExpired(storedToken)) {
        sessionStorage.removeItem('medifind_token');
        sessionStorage.removeItem('medifind_user');
        setIsLoading(false);
        return;
      }

      // Step 2: Validate the token against the backend (catches invalid signatures,
      //         revoked tokens, or any server-side session state changes)
      try {
        const res = await fetch('http://localhost:8080/api/auth/me', {
          headers: { Authorization: `Bearer ${storedToken}` },
        });

        if (!res.ok) {
          // Backend rejected the token — clear it and force re-login
          sessionStorage.removeItem('medifind_token');
          sessionStorage.removeItem('medifind_user');
          setIsLoading(false);
          return;
        }

        // Token is valid — restore user state
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser && typeof parsedUser === 'object' && parsedUser.role) {
          parsedUser.role = parsedUser.role.toUpperCase();
          setToken(storedToken);
          setUser(parsedUser);
        } else {
          sessionStorage.removeItem('medifind_token');
          sessionStorage.removeItem('medifind_user');
        }
      } catch {
        // Network error — allow offline usage with stored credentials
        try {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser && typeof parsedUser === 'object' && parsedUser.role) {
            parsedUser.role = parsedUser.role.toUpperCase();
            setToken(storedToken);
            setUser(parsedUser);
          } else {
            sessionStorage.removeItem('medifind_token');
            sessionStorage.removeItem('medifind_user');
          }
        } catch {
          sessionStorage.removeItem('medifind_token');
          sessionStorage.removeItem('medifind_user');
        }
      } finally {
        // ✅ Session check complete — unblock routing
        setIsLoading(false);
      }
    };

    validateSession();
  }, []);
  // ─────────────────────────────────────────────────────────────────────────

  const login = useCallback((userData, userToken) => {
    // Normalize role to uppercase before storing
    const normalizedUser = {
      ...userData,
      role: (userData.role || '').toUpperCase(),
    };
    sessionStorage.setItem('medifind_token', userToken);
    sessionStorage.setItem('medifind_user', JSON.stringify(normalizedUser));
    setToken(userToken);
    setUser(normalizedUser);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('medifind_token');
    sessionStorage.removeItem('medifind_user');
    setToken(null);
    setUser(null);
  }, []);

  // Listen for 401/403 events dispatched by the axios interceptor.
  // This avoids a full-page window.location.href redirect and lets
  // React Router handle the /login navigation cleanly.
  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('medifind:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('medifind:unauthorized', handleUnauthorized);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
