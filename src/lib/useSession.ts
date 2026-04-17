"use client";
import { useEffect, useState } from "react";

export interface SessionUser {
  name: string;
  role: string;
  username: string;
}

export function useSession() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(r => r.ok ? r.json() : null)
      .then(d => { setUser(d); setLoading(false); });
  }, []);

  const can = (roles: string[]) => !!user && roles.includes(user.role);

  return { user, loading, can };
}
