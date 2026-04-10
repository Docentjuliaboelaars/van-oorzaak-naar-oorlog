'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../../../lib/supabase';

const rollen = ['Duitse burger', 'Duitse leider', 'Soldaat', 'Joodse inwoner'];

const oorzaken = [
  'Verdrag van Versailles',
  'Economische crisis',
  'Hitler aan de macht',
  'Nationalisme',
  'Appeasement',
  'Herbewapening',
];

export default function KaderRolPage() {
  const [rol, setRol] = useState('');
  const [gekozenOorzaken, setGekozenOorzaken] = useState<string[]>([]);
  const [mening, setMening] = useState('');
  const [verwachting, setVerwachting] = useState('');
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
        .eq('opdracht', 'kader_rol')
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

  function toggleOorzaak(oorzaak: string) {
    setMelding('');

    if (gekozenOorzaken.includes(oorzaak)) {
      setGekozenOorzaken((prev) => prev.filter((item) => item !== oorzaak));
      return;
    }

    if (gekozenOorzaken.length >= 2) {
      setMelding('Kies precies 2 oorzaken.');
      return;
    }

    setGekozenOorzaken((prev) => [...prev, oorzaak]);
  }

  async function controleer() {
    const rolGoed = rol.trim().length > 0;
    const oorzakenGoed = gekozenOorzaken.length === 2;
    const meningGoed = mening.trim().length > 30;
    const verwachtingGoed = verwachting.trim().length > 20;

    if (!rolGoed) {
      setMelding('Kies eerst een rol.');
      return;
    }

    if (!oorzakenGoed) {
      setMelding('Kies precies 2 oorzaken.');
      return;
    }

    if (!meningGoed || !verwachtingGoed) {
      setMelding(
        'Schrijf uitgebreider wat jouw personage denkt en wat hij of zij verwacht dat er zal gebeuren.'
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
      rol,
      gekozenOorzaken,
      mening,
      verwachting,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'kader_rol',
        niveau: profile?.niveau ?? 'kader',
        route: '/kader/klaar/rol',
        rol: 'leerling',
        antwoorden: JSON.stringify(antwoordObject),
        uitleg: `${mening}\n\n${verwachting}`,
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
      'Goed gedaan! Je hebt je ingeleefd in een rol en uitgelegd hoe twee oorzaken volgens dat personage bijdragen aan het ontstaan van de Tweede Wereldoorlog.'
    );
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-purple-700">
            Klaaropdracht • kader
          </p>
          <h1 className="mb-4 text-4xl font-bold">🎭 Rolopdracht</h1>
          <p className="text-lg leading-8 text-stone-700">
            Kies een rol en kruip in de huid van iemand uit die tijd. Denk na
            over twee oorzaken van de Tweede Wereldoorlog en schrijf wat jouw
            personage daarvan zou vinden.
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
          <h2 className="mb-4 text-2xl font-bold">Stap 1 — Kies een rol</h2>
          <p className="mb-4 text-stone-700">
            Kies vanuit welk perspectief jij gaat schrijven.
          </p>

          <div className="flex flex-wrap gap-3">
            {rollen.map((item) => (
              <button
                key={item}
                onClick={() => {
                  setRol(item);
                  setMelding('');
                }}
                className={`rounded-2xl px-4 py-3 font-semibold transition ${
                  rol === item
                    ? 'bg-purple-700 text-white'
                    : 'bg-stone-200 hover:bg-stone-300'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm text-stone-600">
            Gekozen rol: <strong>{rol || 'nog geen rol gekozen'}</strong>
          </p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">Stap 2 — Kies 2 oorzaken</h2>
          <p className="mb-4 text-stone-700">
            Kies twee oorzaken die volgens jouw personage belangrijk zijn.
          </p>

          <div className="flex flex-wrap gap-3">
            {oorzaken.map((oorzaak) => {
              const geselecteerd = gekozenOorzaken.includes(oorzaak);

              return (
                <button
                  key={oorzaak}
                  onClick={() => toggleOorzaak(oorzaak)}
                  className={`rounded-2xl px-4 py-3 font-semibold transition ${
                    geselecteerd
                      ? 'bg-purple-700 text-white'
                      : 'bg-stone-200 hover:bg-stone-300'
                  }`}
                >
                  {oorzaak}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-sm text-stone-600">
            Gekozen: <strong>{gekozenOorzaken.length}/2</strong>
          </p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 3 — Wat denkt jouw personage?
          </h2>
          <p className="mb-3 text-stone-700">
            Schrijf wat jouw personage vindt van deze twee oorzaken.
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin:{' '}
            <strong>
              Als {rol || 'deze persoon'} denk ik dat ... belangrijk is, omdat
              ...
            </strong>
          </p>

          <textarea
            value={mening}
            onChange={(e) => setMening(e.target.value)}
            className="min-h-[160px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Als deze persoon denk ik dat ... belangrijk is, omdat ..."
          />
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 4 — Wat verwacht jouw personage?
          </h2>
          <p className="mb-3 text-stone-700">
            Schrijf wat jouw personage denkt dat er nu gaat gebeuren.
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin:{' '}
            <strong>Ik denk dat dit uiteindelijk zal leiden tot ...</strong>
          </p>

          <textarea
            value={verwachting}
            onChange={(e) => setVerwachting(e.target.value)}
            className="min-h-[140px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Ik denk dat dit uiteindelijk zal leiden tot ..."
          />
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <button
            onClick={controleer}
            disabled={saving}
            className="rounded-2xl bg-purple-700 px-5 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:opacity-60"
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
