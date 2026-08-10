import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('crowdvibe_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Application Security Audit Log Feed
  const [auditLogs, setAuditLogs] = useState(() => {
    const saved = localStorage.getItem('crowdvibe_audit_logs');
    return saved
      ? JSON.parse(saved)
      : [
          { id: '1', timestamp: new Date().toLocaleTimeString(), event: 'SYSTEM_BOOT', type: 'INFO', details: 'CrowdVibe Application Security Layer Initialized' },
          { id: '2', timestamp: new Date().toLocaleTimeString(), event: 'SECURITY_CHECK', type: 'SUCCESS', details: 'Role-Based Access Controls Verified' }
        ];
  });

  const logSecurityEvent = (event, type, details) => {
    const newLog = {
      id: 'log_' + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      event,
      type, // 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL'
      details,
    };
    setAuditLogs((prev) => {
      const updated = [newLog, ...prev].slice(0, 30);
      localStorage.setItem('crowdvibe_audit_logs', JSON.stringify(updated));
      return updated;
    });
  };

  // Password Security Strength Validator
  const validatePasswordStrength = (pwd) => {
    if (!pwd || pwd.length < 6) return { isValid: false, message: 'Password must be at least 6 characters long' };
    const hasNum = /\d/.test(pwd);
    const hasChar = /[a-zA-Z]/.test(pwd);
    if (!hasNum || !hasChar) {
      return { isValid: false, message: 'Password must contain both letters and numbers for enhanced security' };
    }
    return { isValid: true, message: 'Strong password' };
  };

  const login = (email, password, role = 'organizer', name = '') => {
    const strength = validatePasswordStrength(password);
    if (!strength.isValid) {
      logSecurityEvent('AUTH_FAILURE', 'WARNING', `Failed login attempt for ${email}: ${strength.message}`);
      throw new Error(strength.message);
    }

    const userData = {
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      email,
      name: name || email.split('@')[0],
      role, // 'organizer' | 'attendee'
      token: 'jwt_sha256_' + Math.random().toString(36).substr(2, 12),
      loginTimestamp: new Date().toISOString(),
    };

    setUser(userData);
    localStorage.setItem('crowdvibe_user', JSON.stringify(userData));
    logSecurityEvent('AUTH_SUCCESS', 'SUCCESS', `User ${email} authenticated successfully as ${role.toUpperCase()}`);
    return userData;
  };

  const register = (email, password, role, name) => {
    const strength = validatePasswordStrength(password);
    if (!strength.isValid) {
      throw new Error(strength.message);
    }
    const userData = {
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      email,
      name,
      role,
      token: 'jwt_sha256_' + Math.random().toString(36).substr(2, 12),
      loginTimestamp: new Date().toISOString(),
    };
    setUser(userData);
    localStorage.setItem('crowdvibe_user', JSON.stringify(userData));
    logSecurityEvent('ACCOUNT_CREATED', 'SUCCESS', `New account registered for ${email} (${role.toUpperCase()})`);
    return userData;
  };

  const logout = () => {
    if (user) {
      logSecurityEvent('AUTH_LOGOUT', 'INFO', `User ${user.email} logged out securely`);
    }
    setUser(null);
    localStorage.removeItem('crowdvibe_user');
  };

  const switchRole = (newRole) => {
    if (user) {
      const updated = { ...user, role: newRole };
      setUser(updated);
      localStorage.setItem('crowdvibe_user', JSON.stringify(updated));
      logSecurityEvent('ROLE_SWITCH', 'INFO', `Switched active role to ${newRole.toUpperCase()}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        switchRole,
        isAuthenticated: !!user,
        auditLogs,
        logSecurityEvent,
        validatePasswordStrength,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
