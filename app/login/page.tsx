'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

export default function LoginPage() {
  const [naam, setNaam] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert('Inloggen mislukt: ' + error.message);
      setLoading(false);
      return;
    }

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      alert('Gebruiker niet gevonden.');
      setLoading(false);
      return;
    }

    const user = userData.user;
    const ingevuldeNaam = naam.trim();

    const { data: existingProfile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      alert('Profiel ophalen mislukt: ' + profileError.message);
      setLoading(false);
      return;
    }

    if (!existingProfile) {
      const { error: insertError } = await supabase.from('profiles').insert({
        id: user.id,
        email: user.email,
        naam: ingevuldeNaam,
        full_name: ingevuldeNaam,
      });

      if (insertError) {
        alert('Profiel aanmaken mislukt: ' + insertError.message);
        setLoading(false);
        return;
      }
    } else {
      const updates: {
        email?: string | null;
        naam?: string;
        full_name?: string;
      } = {};

      if (!existingProfile.email && user.email) {
        updates.email = user.email;
      }

      if (ingevuldeNaam !== '') {
        updates.naam = ingevuldeNaam;
        updates.full_name = ingevuldeNaam;
      }

      if (Object.keys(updates).length > 0) {
        const { error: updateError } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id);

        if (updateError) {
          alert('Profiel bijwerken mislukt: ' + updateError.message);
          setLoading(false);
          return;
        }
      }
    }

    const { data: teacher, error: teacherError } = await supabase
      .from('teachers')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (teacherError) {
      alert('Controleren docent mislukt: ' + teacherError.message);
      setLoading(false);
      return;
    }

    if (teacher) {
      window.location.href = '/docent';
    } else {
      window.location.href = '/niveau';
    }
  };

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 shadow-sm">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
          Login
        </p>
        <h1 className="mb-4 text-4xl font-bold">Log in</h1>
        <p className="mb-6 text-stone-700">
          Vul je naam, e-mailadres en wachtwoord in.
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="text"
            placeholder="Naam"
            value={naam}
            onChange={(e) => setNaam(e.target.value)}
            className="w-full rounded-2xl border border-stone-300 p-4"
            required
          />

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
            {loading ? 'Bezig met inloggen...' : 'Inloggen'}
          </button>
        </form>

        <p className="mt-6 text-sm text-stone-700">
          Nog geen account?{' '}
          <Link href="/register" className="font-semibold text-amber-700 underline">
            Registreren
          </Link>
        </p>

        <Link
          href="/"
          className="mt-6 inline-block text-sm font-semibold text-amber-700"
        >
          ← Terug naar home
        </Link>
      </div>
    </main>
  );
}