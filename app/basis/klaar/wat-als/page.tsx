'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../../../lib/supabase';

export default function BasisWatAlsPage() {
  const [oorzaak, setOorzaak] = useState('');
  const [verandering, setVerandering] = useState('');
  const [gevolg, setGevolg] = useState('');
  const [uitleg, setUitleg] = useState('');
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
        .eq('opdracht', 'basis_wat_als')
        .maybeSingle();

      if (!error && data?.feedback_docent) {
        setDocentFeedback(data.feedback_docent);
      }

      setLoadingFeedback(false);
    }

    loadFeedback();
  }, []);

  const oorzaakUitleg = useMemo(() => {
    if (oorzaak === 'Verdrag van Versailles') {
      return 'Duitsland moest na de Eerste Wereldoorlog veel accepteren en betalen.';
    }
    if (oorzaak === 'Economische crisis') {
      return 'Veel mensen waren arm of werkloos en ontevreden.';
    }
    if (oorzaak === 'Hitler aan de macht') {
      return 'Hitler kreeg steeds meer macht in Duitsland.';
    }
    if (oorzaak === 'Ontevredenheid in Duitsland') {
      return 'Veel mensen in Duitsland voelden zich boos en oneerlijk behandeld.';
    }
    return '';
  }, [oorzaak]);

  const controleer = async () => {
    const goed =
      oorzaak.trim().length > 0 &&
      verandering.trim().length > 3 &&
      gevolg.trim().length > 3 &&
      uitleg.trim().length > 3;

    if (!goed) {
      setMelding(
        'Vul alle stappen in. Kies een oorzaak en schrijf bij elk vak een korte uitleg.'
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
      niveau: profile?.niveau ?? 'basis',
      oorzaak,
      verandering,
      gevolg,
      uitleg,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'basis_wat_als',
        niveau: profile?.niveau ?? 'basis',
        route: '/basis/klaar/wat-als',
        rol: 'leerling',
        antwoorden: JSON.stringify(antwoordObject),
        uitleg,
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
      'Goed gedaan! Je hebt nagedacht over wat er anders had kunnen gebeuren.'
    );
  };

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Klaaropdracht • basis
          </p>
          <h1 className="mb-4 text-4xl font-bold">🔮 Wat als...?</h1>
          <p className="text-lg leading-8 text-stone-700">
            Kies één oorzaak van de Tweede Wereldoorlog en denk na over wat er
            anders had kunnen gebeuren.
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
          <h2 className="mb-4 text-2xl font-bold">Stap 1 — Kies een oorzaak</h2>
          <p className="mb-3 text-stone-700">
            Kies één oorzaak waar jij mee wilt werken.
          </p>

          <select
            value={oorzaak}
            onChange={(e) => setOorzaak(e.target.value)}
            className="w-full rounded-2xl border border-stone-300 p-4"
          >
            <option value="">Kies een oorzaak</option>
            <option value="Verdrag van Versailles">
              Verdrag van Versailles
            </option>
            <option value="Economische crisis">Economische crisis</option>
            <option value="Hitler aan de macht">Hitler aan de macht</option>
            <option value="Ontevredenheid in Duitsland">
              Ontevredenheid in Duitsland
            </option>
          </select>

          {oorzaakUitleg && (
            <div className="mt-4 rounded-2xl bg-blue-50 p-4">
              <p className="font-semibold text-blue-800">{oorzaak}</p>
              <p className="mt-1 text-stone-700">{oorzaakUitleg}</p>
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 2 — Wat verander jij?
          </h2>
          <p className="mb-3 text-stone-700">
            Schrijf op wat er anders zou zijn geweest.
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Wat als ... niet was gebeurd?</strong>
          </p>

          <textarea
            value={verandering}
            onChange={(e) => setVerandering(e.target.value)}
            className="min-h-[120px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Wat als ... niet was gebeurd?"
          />
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 3 — Wat zou er dan gebeuren?
          </h2>
          <p className="mb-3 text-stone-700">
            Schrijf op wat volgens jou het gevolg zou zijn.
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Dan zou ...</strong>
          </p>

          <textarea
            value={gevolg}
            onChange={(e) => setGevolg(e.target.value)}
            className="min-h-[120px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Dan zou ..."
          />
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 4 — Waarom denk jij dat?
          </h2>
          <p className="mb-3 text-stone-700">
            Leg kort uit waarom jij dat denkt.
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Dat denk ik, omdat ...</strong>
          </p>

          <textarea
            value={uitleg}
            onChange={(e) => setUitleg(e.target.value)}
            className="min-h-[120px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Dat denk ik, omdat ..."
          />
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
            href="/basis/klaar"
            className="inline-block text-sm font-semibold text-amber-700"
          >
            ← Terug naar klaar-opdrachten
          </Link>
        </div>
      </div>
    </main>
  );
}
