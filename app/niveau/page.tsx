'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function NiveauPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [naam, setNaam] = useState('');
  const [niveau, setNiveau] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadProfile() {
      setErrorMessage('');

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = '/login';
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('naam, niveau, full_name')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        setErrorMessage(
          `Er ging iets mis bij het ophalen van je profiel: ${error.message}`
        );
        setLoading(false);
        return;
      }

      if (profile) {
        setNaam(profile.naam ?? profile.full_name ?? '');
        setNiveau(profile.niveau ?? '');
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  async function saveAndGo(chosenLevel: 'basis' | 'kader') {
    setErrorMessage('');
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      window.location.href = '/login';
      return;
    }

    const { data: existingProfile, error: profileCheckError } = await supabase
      .from('profiles')
      .select('id, naam, full_name')
      .eq('id', user.id)
      .maybeSingle();

    if (profileCheckError) {
      setErrorMessage(
        `Controleren van profiel mislukt: ${profileCheckError.message}`
      );
      setSaving(false);
      return;
    }

    let saveError = null;

    if (existingProfile) {
      const updates: {
        niveau: 'basis' | 'kader';
        email?: string | null;
        naam?: string;
        full_name?: string;
      } = {
        niveau: chosenLevel,
        email: user.email,
      };

      // Houd naam en full_name gevuld als die al bekend zijn
      if (naam.trim() !== '') {
        updates.naam = naam.trim();
        updates.full_name = naam.trim();
      }

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id);

      saveError = error;
    } else {
      const ingevuldeNaam = naam.trim();

      const { error } = await supabase.from('profiles').insert({
        id: user.id,
        email: user.email,
        naam: ingevuldeNaam,
        full_name: ingevuldeNaam,
        niveau: chosenLevel,
      });

      saveError = error;
    }

    if (saveError) {
      setErrorMessage(`Opslaan mislukt: ${saveError.message}`);
      setSaving(false);
      return;
    }

    setNiveau(chosenLevel);

    if (chosenLevel === 'basis') {
      window.location.href = '/basis/nulmeting';
    } else {
      window.location.href = '/kader/nulmeting';
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-stone-100 px-6 py-10">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-stone-900">Even laden...</h1>
          <p className="mt-4 text-lg text-stone-700">
            We controleren je gegevens.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="rounded-[2rem] bg-white p-10 shadow-sm">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-blue-700">
            Jouw gegevens
          </p>
          <h1 className="text-5xl font-bold leading-tight">Kies je niveau</h1>
          <p className="mt-6 text-2xl text-stone-700">
            Welkom{naam ? `, ${naam}` : ''}. Kies hieronder de route die bij jou
            past.
          </p>

          {errorMessage && (
            <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-red-700">
              {errorMessage}
            </p>
          )}
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-[2rem] border-l-8 border-amber-500 bg-white p-10 shadow-sm">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">
              Route 1
            </p>
            <h2 className="text-4xl font-bold text-stone-900">Basis</h2>
            <p className="mt-6 text-xl leading-10 text-stone-700">
              Ga naar de basisroute met theorie, oefenen, nulmeting,
              hoofdopdracht, samenwerkingsopdracht en klaaropdrachten.
            </p>

            <button
              onClick={() => saveAndGo('basis')}
              disabled={saving}
              className="mt-8 inline-block rounded-2xl bg-amber-100 px-6 py-4 text-lg font-semibold text-amber-800 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Bezig met opslaan...' : 'Open basis →'}
            </button>
          </section>

          <section className="rounded-[2rem] border-l-8 border-green-500 bg-white p-10 shadow-sm">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-green-700">
              Route 2
            </p>
            <h2 className="text-4xl font-bold text-stone-900">Kader</h2>
            <p className="mt-6 text-xl leading-10 text-stone-700">
              Ga naar de kaderroute met theorie, oefenen, nulmeting,
              hoofdopdracht, samenwerkingsopdracht en klaaropdrachten.
            </p>

            <button
              onClick={() => saveAndGo('kader')}
              disabled={saving}
              className="mt-8 inline-block rounded-2xl bg-green-100 px-6 py-4 text-lg font-semibold text-green-800 transition hover:bg-green-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Bezig met opslaan...' : 'Open kader →'}
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}
