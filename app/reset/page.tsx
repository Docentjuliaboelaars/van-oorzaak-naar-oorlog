'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function ResetPage() {
  const [password, setPassword] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase.auth.updateUser({
      password: password,
    });

    if (error) {
      alert('Fout: ' + error.message);
      return;
    }

    alert('Wachtwoord aangepast! Je kunt nu inloggen.');
    window.location.href = '/login';
  };

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="mb-4 text-3xl font-bold">Nieuw wachtwoord</h1>

        <form onSubmit={handleReset} className="space-y-4">
          <input
            type="password"
            placeholder="Nieuw wachtwoord"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-2xl border p-4"
          />

          <button
            type="submit"
            className="w-full rounded-2xl bg-amber-700 py-3 text-white"
          >
            Wachtwoord opslaan
          </button>
        </form>
      </div>
    </main>
  );
}
