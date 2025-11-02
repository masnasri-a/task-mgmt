import { jwtDecode } from 'jwt-decode';

interface JWTPayload {
  sub: string;
  email: string;
  role: string;
  exp: number;
}

export function getRoleFromToken(token: string): string | null {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    return decoded.role;
  } catch {
    return null;
  }
}

export function getUserFromToken(token: string): JWTPayload | null {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    return decoded;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    return Date.now() >= decoded.exp * 1000;
  } catch {
    return true;
  }
}

export function redirectByRole(role: string): string {
  switch (role) {
    case 'super_admin':
      return '/admin';
    case 'org_admin':
    case 'member':
    case 'viewer':
    default:
      return '/dashboard';
  }
}