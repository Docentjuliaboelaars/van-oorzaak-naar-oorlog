'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../../../lib/supabase';

const oorzaken = [
  'Verdrag van Versailles',
  'Economische crisis',
  'Hitler aan de macht',
  'Nationalisme',
  'Appeasement',
  'Herbewapening',
];

export default function KaderWatAlsPage() {
  const [oorzaak1, setOorzaak1] = useState('');
  const [oorzaak2, setOorzaak2] = useState('');
  const [verandering, setVerandering] = useState('');
  const [eersteGevolg, setEersteGevolg] = useState('');
  const [latereGevolg, setLatereGevolg] = useState('');
  const [eindGevolg, setEindGevolg] = useState('');
  const [melding, setMelding] = useState('');
  const [saving, setSaving] = useState(false);

  const [docentFeedback, setDocentFeedback] = useState('');
  const [loadingFeedback, setLoadingFeedback] = useState(true);

  useEffect(() => {
    async function loadFeedback() {
      setLoadingFeedback(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoadingFeedback(false);
        return;
      }

      const { data, error } = await supabase
        .from('submissions')
        .select('feedback_docent')
        .eq('user_id', user.id)
        .eq('opdracht', 'kader_wat_als')
        .maybeSingle();

      if (!error && data?.feedback_docent) {
        setDocentFeedback(data.feedback_docent);
      } else {
        setDocentFeedback('');
      }

      setLoadingFeedback(false);
    }

    loadFeedback();
  }, []);

  const controleer = async () => {
    if (!oorzaak1 || !oorzaak2) {
      setMelding('Kies eerst twee oorzaken.');
      return;
    }

    if (oorzaak1 === oorzaak2) {
      setMelding('Kies twee verschillende oorzaken.');
      return;
    }

    const goed =
      verandering.trim().length > 3 &&
      eersteGevolg.trim().length > 3 &&
      latereGevolg.trim().length > 3 &&
      eindGevolg.trim().length > 3;

    if (!goed) {
      setMelding(
        'Nog niet alles is goed ingevuld. Leg uitgebreider uit wat er zou veranderen, wat er eerst en daarna zou gebeuren en wat volgens jou het eindgevolg zou zijn.'
      );
      return;
    }

    setSaving(true);
    setMelding('');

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
      oorzaak1,
      oorzaak2,
      verandering,
      eersteGevolg,
      latereGevolg,
      eindGevolg,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'kader_wat_als',
        niveau: profile?.niveau ?? 'kader',
        route: '/kader/klaar/wat-als',
        rol: 'leerling',
        antwoorden: JSON.stringify(antwoordObject),
        uitleg: `${verandering}\n\n${eersteGevolg}\n\n${latereGevolg}\n\n${eindGevolg}`,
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

    setMelding(
      'Goed gedaan! Je hebt laten zien dat je kunt nadenken over hoe een verandering in twee oorzaken het verloop naar de Tweede Wereldoorlog had kunnen beïnvloeden.'
    );
  };

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Klaaropdracht • kader
          </p>
          <h1 className="mb-4 text-4xl font-bold">🔮 Wat als...?</h1>
          <p className="text-lg leading-8 text-stone-700">
            Kies twee oorzaken van de Tweede Wereldoorlog en bedenk wat er zou
            gebeuren als deze oorzaken anders waren geweest.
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
            Stap 1 — Kies twee oorzaken
          </h2>
          <p className="mb-3 text-stone-700">
            Kies twee verschillende oorzaken die jij wilt veranderen.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <select
              value={oorzaak1}
              onChange={(e) => setOorzaak1(e.target.value)}
              className="w-full rounded-2xl border border-stone-300 p-4"
            >
              <option value="">Kies oorzaak 1</option>
              {oorzaken.map((oorzaak) => (
                <option key={oorzaak} value={oorzaak}>
                  {oorzaak}
                </option>
              ))}
            </select>

            <select
              value={oorzaak2}
              onChange={(e) => setOorzaak2(e.target.value)}
              className="w-full rounded-2xl border border-stone-300 p-4"
            >
              <option value="">Kies oorzaak 2</option>
              {oorzaken.map((oorzaak) => (
                <option key={oorzaak} value={oorzaak}>
                  {oorzaak}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">Stap 2 — Wat verander je?</h2>
          <p className="mb-3 text-stone-700">
            Leg uit wat er anders zou zijn geweest bij deze twee oorzaken.
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin:{' '}
            <strong>
              Wat als {oorzaak1 || '...'} en {oorzaak2 || '...'} anders waren
              geweest?
            </strong>
          </p>

          <textarea
            value={verandering}
            onChange={(e) => setVerandering(e.target.value)}
            className="min-h-[140px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Wat als deze twee oorzaken anders waren geweest?"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-bold">Eerst</h2>
            <p className="mb-3 text-stone-700">
              Wat zou als eerste veranderen?
            </p>
            <p className="mb-3 text-sm text-stone-600">
              Hulpzin: <strong>Eerst zou ...</strong>
            </p>

            <textarea
              value={eersteGevolg}
              onChange={(e) => setEersteGevolg(e.target.value)}
              className="min-h-[140px] w-full rounded-2xl border border-stone-300 p-4"
              placeholder="Eerst zou ..."
            />
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-bold">Daarna</h2>
            <p className="mb-3 text-stone-700">Wat zou daarna gebeuren?</p>
            <p className="mb-3 text-sm text-stone-600">
              Hulpzin: <strong>Daarna zou ...</strong>
            </p>

            <textarea
              value={latereGevolg}
              onChange={(e) => setLatereGevolg(e.target.value)}
              className="min-h-[140px] w-full rounded-2xl border border-stone-300 p-4"
              placeholder="Daarna zou ..."
            />
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-bold">Uiteindelijk</h2>
            <p className="mb-3 text-stone-700">
              Wat is volgens jou het eindgevolg?
            </p>
            <p className="mb-3 text-sm text-stone-600">
              Hulpzin: <strong>Uiteindelijk zou ...</strong>
            </p>

            <textarea
              value={eindGevolg}
              onChange={(e) => setEindGevolg(e.target.value)}
              className="min-h-[140px] w-full rounded-2xl border border-stone-300 p-4"
              placeholder="Uiteindelijk zou ..."
            />
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <button
            onClick={controleer}
            disabled={saving}
            className="rounded-2xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? 'Bezig met opslaan...' : 'Controleer mijn opdracht'}
          </button>

          {melding && (
            <div className="mt-4 rounded-2xl bg-stone-100 p-4">
              <p className="font-semibold text-stone-700">{melding}</p>
            </div>
          )}
        </div>

        <div>
          <Link
            href="/kader/klaar"
            className="inline-block text-sm font-semibold text-amber-700"
          >
            ← Terug naar klaar-opdrachten
          </Link>
        </div>
      </div>
    </main>
  );
}
