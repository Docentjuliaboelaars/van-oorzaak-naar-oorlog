'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [melding, setMelding] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setMelding('');

    if (!email || !password) {
      setMelding('Vul je e-mailadres en wachtwoord in.');
      return;
    }

    if (password.length < 6) {
      setMelding('Je wachtwoord moet minstens 6 tekens hebben.');
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setMelding('Registreren mislukt: ' + error.message);
      setLoading(false);
      return;
    }

    setMelding(
      'Account aangemaakt. Kijk in je mail om je account te bevestigen. Daarna kun je inloggen.'
    );
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 shadow-sm">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
          Registreren
        </p>
        <h1 className="mb-4 text-4xl font-bold">Maak een account aan</h1>
        <p className="mb-6 text-stone-700">
          Vul je e-mailadres en wachtwoord in.
        </p>

        <form onSubmit={handleRegister} className="space-y-4">
          <input
            type="email"
            placeholder="E-mailadres"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl border border-stone-300 p-4"
            required
          />

          <input
            type="password"
            placeholder="Wachtwoord"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-2xl border border-stone-300 p-4"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-amber-700 px-4 py-3 font-semibold text-white transition hover:bg-amber-800 disabled:opacity-70"
          >
            {loading ? 'Bezig met registreren...' : 'Registreren'}
          </button>
        </form>

        {melding && (
          <p className="mt-4 rounded-2xl bg-stone-100 p-4 text-sm text-stone-700">
            {melding}
          </p>
        )}

        <Link
          href="/login"
          className="mt-6 inline-block text-sm font-semibold text-amber-700"
        >
          ← Terug naar login
        </Link>
      </div>
    </main>
  );
}