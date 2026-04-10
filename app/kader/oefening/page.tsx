'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';

export default function KaderOefeningPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [antwoord, setAntwoord] = useState('');
  const [melding, setMelding] = useState('');

  const [docentFeedback, setDocentFeedback] = useState('');
  const [loadingFeedback, setLoadingFeedback] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = '/login';
        return;
      }

      await loadFeedback(user.id);
      setLoading(false);
    };

    checkUser();
  }, []);

  async function loadFeedback(userId: string) {
    setLoadingFeedback(true);

    const { data, error } = await supabase
      .from('submissions')
      .select('feedback_docent')
      .eq('user_id', userId)
      .eq('opdracht', 'kader_oefening')
      .maybeSingle();

    if (!error && data?.feedback_docent) {
      setDocentFeedback(data.feedback_docent);
    } else {
      setDocentFeedback('');
    }

    setLoadingFeedback(false);
  }

  async function handleOpslaanEnVerder() {
    setMelding('');

    if (antwoord.trim().length < 3) {
      setMelding(
        'Schrijf een uitgebreidere uitleg over hoe de oorzaken samenhangen.'
      );
      return;
    }

    setSaving(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setSaving(false);
      setMelding('Je bent niet ingelogd. Log opnieuw in.');
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('full_name, naam, niveau')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      setSaving(false);
      setMelding('Er ging iets mis bij het ophalen van je profiel.');
      return;
    }

    const echteNaam = profile?.full_name?.trim() || profile?.naam?.trim() || '';

    const antwoordObject = {
      naam: echteNaam,
      niveau: profile?.niveau ?? 'kader',
      antwoord,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'kader_oefening',
        niveau: profile?.niveau ?? 'kader',
        route: '/kader/bom',
        rol: 'leerling',
        antwoorden: JSON.stringify(antwoordObject),
        uitleg: antwoord,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,opdracht',
      }
    );

    setSaving(false);

    if (saveError) {
      setMelding('Opslaan mislukt: ' + saveError.message);
      return;
    }

    window.location.href = '/kader/bom';
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
        <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-lg">Controleren of je bent ingelogd...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-700">
            Kader oefening
          </p>
          <h1 className="mb-4 text-4xl font-bold">Extra oefening oorzaken</h1>
          <p className="text-lg leading-8 text-stone-700">
            Je gaat eerst nog een extra oefening maken voordat je verder gaat
            naar de bom-opdracht voor kader.
          </p>
        </div>

        {!loadingFeedback && docentFeedback && (
          <div className="rounded-3xl border border-green-200 bg-green-50 p-8 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold text-green-800">
              Feedback van je docent
            </h2>
            <p className="whitespace-pre-line text-stone-700">
              {docentFeedback}
            </p>
          </div>
        )}

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Leg uit hoe oorzaken samenhangen
          </h2>

          <p className="mb-3 text-stone-700">
            Kies twee of drie oorzaken van de Tweede Wereldoorlog en leg uit hoe
            deze met elkaar samenhangen.
          </p>

          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Deze oorzaken hangen samen omdat ...</strong>
          </p>

          <textarea
            value={antwoord}
            onChange={(e) => setAntwoord(e.target.value)}
            className="min-h-[160px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Deze oorzaken hangen samen omdat ..."
          />

          <button
            onClick={handleOpslaanEnVerder}
            disabled={saving}
            className="mt-6 inline-block rounded-2xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
          >
            {saving ? 'Bezig met opslaan...' : 'Ga naar de kader bom-opdracht'}
          </button>

          {melding && (
            <div className="mt-4 rounded-2xl bg-stone-100 p-4 text-stone-900">
              {melding}
            </div>
          )}
        </div>

        <a
          href="/niveau"
          className="inline-block text-sm font-semibold text-amber-700"
        >
          ← Terug naar niveau
        </a>
      </div>
    </main>
  );
}
