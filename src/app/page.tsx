"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { loadState, saveState, setLoggedIn } from "@/lib/storage";
import { LogIn } from "lucide-react";

const VALID_USER = "Peter";
const VALID_PASS = "peter1904";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const state = loadState();
    if (state.auth.loggedIn) {
      router.replace("/app");
    } else {
      setChecking(false);
    }
  }, [router]);

  if (checking) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (username === VALID_USER && password === VALID_PASS) {
      const state = loadState();
      saveState(setLoggedIn(state, true));
      router.replace("/app");
    } else {
      setError("Fel användarnamn eller lösenord");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-6 rounded-2xl bg-gray-900 p-8 shadow-xl"
      >
        <div className="flex flex-col items-center gap-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600">
            <LogIn className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold">Hälsotracker</h1>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Användarnamn"
            value={username}
            onChange={(e) => { setUsername(e.target.value); setError(""); }}
            className="w-full rounded-lg bg-gray-800 px-4 py-3 text-gray-100 placeholder-gray-500 outline-none ring-1 ring-gray-700 focus:ring-emerald-500"
            autoComplete="username"
          />
          <input
            type="password"
            placeholder="Lösenord"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
            className="w-full rounded-lg bg-gray-800 px-4 py-3 text-gray-100 placeholder-gray-500 outline-none ring-1 ring-gray-700 focus:ring-emerald-500"
            autoComplete="current-password"
          />
        </div>

        {error && (
          <p className="text-center text-sm text-red-400">{error}</p>
        )}

        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-500 active:bg-emerald-700"
        >
          Logga in
        </button>
      </form>
    </div>
  );
}
