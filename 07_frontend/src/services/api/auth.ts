import type { AuthUser } from "../../types/auth";
import { apiRequest } from "./client";

interface AuthResponse {
  user: AuthUser;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const data = await apiRequest<AuthResponse>("/api/auth/me");
  return data.user;
}

export async function login(input: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const data = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function register(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const data = await apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function logout(): Promise<void> {
  await apiRequest<{ loggedOut: boolean }>("/api/auth/logout", {
    method: "POST",
  });
}
