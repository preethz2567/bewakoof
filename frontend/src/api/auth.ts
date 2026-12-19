import { API_BASE_URL } from "./catalog";
import { getSessionId } from "./session";

export interface UserDto {
  id: number;
  email: string;
  fullName: string;
  phone?: string | null;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: UserDto;
}

const TOKEN_KEY = "bwk_auth_token";

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function loginApi(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Session-Id": getSessionId(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? "Invalid email or password");
  }
  return res.json() as Promise<AuthResponse>;
}

export async function signupApi(payload: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Session-Id": getSessionId(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? "Could not create account");
  }
  return res.json() as Promise<AuthResponse>;
}

export async function fetchMeApi(token: string): Promise<UserDto> {
  const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error("Session expired");
  }
  return res.json() as Promise<UserDto>;
}
