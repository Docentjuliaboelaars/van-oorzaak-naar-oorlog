'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../../../lib/supabase';

export default function BasisRolPage() {
  const [rol, setRol] = useState('');
  const [oorzaak, setOorzaak] = useState('');
  const [ervaring, setErvaring] = useState('');
  const [gevolg, setGevolg] = useState('');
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
        .eq('opdracht', 'basis_rol')
        .maybeSingle();

      if (!error && data?.feedback_docent) {
        setDocentFeedback(data.feedback_docent);
      }

      setLoadingFeedback(false);
    }

    loadFeedback();
  }, []);

  const rolUitleg = useMemo(() => {
    if (rol === 'Duitse burger') {
      return 'Je woont in Duitsland en merkt wat er in het land verandert.';
    }
    if (rol === 'Kind in Duitsland') {
      return 'Je bent jong en ziet wat er thuis, op straat en op school gebeurt.';
    }
    if (rol === 'Leider van Duitsland') {
      return 'Je neemt beslissingen en hebt invloed op het land.';
    }
    return '';
  }, [rol]);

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
      rol.trim().length > 0 &&
      oorzaak.trim().length > 0 &&
      ervaring.trim().length > 3 &&
      gevolg.trim().length > 3;

    if (!goed) {
      setMelding(
        'Vul eerst alle stappen in. Kies een rol, kies een oorzaak en schrijf bij beide vakken een korte uitleg.'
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
      rol,
      oorzaak,
      ervaring,
      gevolg,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'basis_rol',
        niveau: profile?.niveau ?? 'basis',
        route: '/basis/klaar/rol',
        rol: 'leerling',
        antwoorden: JSON.stringify(antwoordObject),
        uitleg: `${ervaring}\n\n${gevolg}`,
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
      'Goed gedaan! Je hebt vanuit een rol nagedacht over een oorzaak en een mogelijk gevolg.'
    );
  };

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-purple-700">
            Klaaropdracht • basis
          </p>
          <h1 className="mb-4 text-4xl font-bold">🎭 Kruip in een rol</h1>
          <p className="text-lg leading-8 text-stone-700">
            Kies een rol en denk na over hoe iemand in die tijd een oorzaak van
            de Tweede Wereldoorlog kon merken.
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
          <p className="mb-3 text-stone-700">
            Kies wie jij bent in deze opdracht.
          </p>

          <select
            value={rol}
            onChange={(e) => setRol(e.target.value)}
            className="w-full rounded-2xl border border-stone-300 p-4"
          >
            <option value="">Kies een rol</option>
            <option value="Duitse burger">Duitse burger</option>
            <option value="Kind in Duitsland">Kind in Duitsland</option>
            <option value="Leider van Duitsland">Leider van Duitsland</option>
          </select>

          {rolUitleg && (
            <div className="mt-4 rounded-2xl bg-purple-50 p-4">
              <p className="font-semibold text-purple-800">{rol}</p>
              <p className="mt-1 text-stone-700">{rolUitleg}</p>
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">Stap 2 — Kies een oorzaak</h2>
          <p className="mb-3 text-stone-700">
            Kies welke oorzaak jij in jouw rol het sterkst merkt.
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
            <div className="mt-4 rounded-2xl bg-amber-50 p-4">
              <p className="font-semibold text-amber-800">{oorzaak}</p>
              <p className="mt-1 text-stone-700">{oorzaakUitleg}</p>
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 3 — Wat merk jij hiervan?
          </h2>
          <p className="mb-3 text-stone-700">
            Schrijf kort op wat jij merkt in jouw rol.
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Ik ben een ... en ik merk dat ...</strong>
          </p>

          <textarea
            value={ervaring}
            onChange={(e) => setErvaring(e.target.value)}
            className="min-h-[120px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Ik ben een ... en ik merk dat ..."
          />
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 4 — Wat kan het gevolg zijn?
          </h2>
          <p className="mb-3 text-stone-700">
            Schrijf kort op wat hierdoor kan gebeuren.
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Daardoor ...</strong>
          </p>

          <textarea
            value={gevolg}
            onChange={(e) => setGevolg(e.target.value)}
            className="min-h-[120px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Daardoor ..."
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
