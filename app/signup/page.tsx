'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function SignupPage() {
  const [naam, setNaam] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [niveau, setNiveau] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!naam || !email || !password || !niveau) {
      alert('Vul eerst je naam, e-mailadres, wachtwoord en niveau in.');
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      alert('Account aanmaken mislukt: ' + error.message);
      return;
    }

    const user = data.user;

    if (!user) {
      setLoading(false);
      alert('Gebruiker niet gevonden na het aanmaken van het account.');
      return;
    }

    const { error: profileError } = await supabase.from('profiles').insert([
      {
        user_id: user.id,
        naam: naam,
        niveau: niveau,
        role: 'student',
      },
    ]);

    if (profileError) {
      setLoading(false);
      alert('Profiel opslaan mislukt: ' + profileError.message);
      return;
    }

    setLoading(false);
    alert('Account aangemaakt! Je kunt nu inloggen.');
    window.location.href = '/login';
  };

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 shadow-sm">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
          Account maken
        </p>
        <h1 className="mb-4 text-4xl font-bold">Maak een account</h1>
        <p className="mb-6 text-stone-700">
          Vul je gegevens in. Kies ook of je op basis of kader werkt.
        </p>

        <form onSubmit={handleSignup} className="space-y-4">
          <input
            type="text"
            placeholder="Jouw naam"
            value={naam}
            onChange={(e) => setNaam(e.target.value)}
            className="w-full rounded-2xl border border-stone-300 p-4"
          />

          <input
            type="email"
            placeholder="E-mailadres"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl border border-stone-300 p-4"
          />

          <input
            type="password"
            placeholder="Wachtwoord"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-2xl border border-stone-300 p-4"
          />

          <div className="rounded-2xl border border-stone-300 p-4">
            <p className="mb-3 font-semibold text-stone-800">
              Op welk niveau werk jij?
            </p>

            <label className="mb-3 block">
              <input
                type="radio"
                name="niveau"
                value="basis"
                checked={niveau === 'basis'}
                onChange={(e) => setNiveau(e.target.value)}
                className="mr-3"
              />
              Basis
            </label>

            <label className="block">
              <input
                type="radio"
                name="niveau"
                value="kader"
                checked={niveau === 'kader'}
                onChange={(e) => setNiveau(e.target.value)}
                className="mr-3"
              />
              Kader
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-amber-700 py-3 font-semibold text-white transition hover:bg-amber-800 disabled:opacity-60"
          >
            {loading ? 'Account wordt gemaakt...' : 'Account aanmaken'}
          </button>
        </form>
      </div>
    </main>
  );
}
