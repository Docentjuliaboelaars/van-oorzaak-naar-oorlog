'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Flame from '../../../components/Flame';
import { supabase } from '../../../../lib/supabase';

const beschikbareOorzaken = [
  'Verdrag van Versailles',
  'Economische crisis',
  'Hitler aan de macht',
  'Zwakke Volkenbond',
  'Ontevredenheid in Duitsland',
];

type SavedAntwoorden = {
  gekozenOorzaken?: string[];
  tankSlots?: (string | null)[];
  gevolg?: string;
  uitleg?: string;
};

export default function BasisLontPage() {
  const [gekozenOorzaken, setGekozenOorzaken] = useState<string[]>([]);
  const [tankSlots, setTankSlots] = useState<(string | null)[]>([
    null,
    null,
    null,
  ]);
  const [draggedCause, setDraggedCause] = useState<string | null>(null);
  const [gevolg, setGevolg] = useState('');
  const [uitleg, setUitleg] = useState('');
  const [melding, setMelding] = useState('');
  const [showFlame, setShowFlame] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);

  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [teacherFeedbackDate, setTeacherFeedbackDate] = useState('');
  const [loadingTeacherFeedback, setLoadingTeacherFeedback] = useState(true);

  useEffect(() => {
    loadPageData();
  }, []);

  async function loadPageData() {
    setLoadingPage(true);

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      window.location.href = '/login';
      return;
    }

    await loadExistingSubmission(user.id);
    await loadTeacherFeedback(user.id);

    setLoadingPage(false);
  }

  async function loadExistingSubmission(currentUserId: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select('antwoorden, uitleg')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'basis_lont')
      .maybeSingle();

    if (error || !data) return;

    let parsedAntwoorden: SavedAntwoorden = {};

    if (data.antwoorden) {
      try {
        parsedAntwoorden = JSON.parse(data.antwoorden);
      } catch {
        parsedAntwoorden = {};
      }
    }

    setGekozenOorzaken(parsedAntwoorden.gekozenOorzaken ?? []);
    setTankSlots(parsedAntwoorden.tankSlots ?? [null, null, null]);
    setGevolg(parsedAntwoorden.gevolg ?? '');
    setUitleg(parsedAntwoorden.uitleg ?? data.uitleg ?? '');
  }

  async function loadTeacherFeedback(currentUserId: string) {
    setLoadingTeacherFeedback(true);

    const { data, error } = await supabase
      .from('submissions')
      .select('feedback_docent, feedback_updated_at')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'basis_lont')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      setTeacherFeedback(data.feedback_docent || '');
      setTeacherFeedbackDate(data.feedback_updated_at || '');
    } else {
      setTeacherFeedback('');
      setTeacherFeedbackDate('');
    }

    setLoadingTeacherFeedback(false);
  }

  function toggleOorzaak(oorzaak: string) {
    setMelding('');
    setShowFlame(false);

    if (gekozenOorzaken.includes(oorzaak)) {
      setGekozenOorzaken((prev) => prev.filter((item) => item !== oorzaak));
      setTankSlots((prev) =>
        prev.map((slot) => (slot === oorzaak ? null : slot))
      );
      return;
    }

    if (gekozenOorzaken.length >= 3) {
      setMelding('Kies precies 3 oorzaken.');
      return;
    }

    setGekozenOorzaken((prev) => [...prev, oorzaak]);
  }

  function handleDrop(slotIndex: number) {
    if (!draggedCause) return;
    if (!gekozenOorzaken.includes(draggedCause)) return;

    setTankSlots((prev) => {
      const nieuweSlots = [...prev];
      const bestaandIndex = nieuweSlots.findIndex(
        (item) => item === draggedCause
      );

      if (bestaandIndex !== -1) {
        nieuweSlots[bestaandIndex] = null;
      }

      nieuweSlots[slotIndex] = draggedCause;
      return nieuweSlots;
    });

    setDraggedCause(null);
    setMelding('');
    setShowFlame(false);
  }

  function haalUitTank(slotIndex: number) {
    setTankSlots((prev) => {
      const nieuweSlots = [...prev];
      nieuweSlots[slotIndex] = null;
      return nieuweSlots;
    });

    setMelding('');
    setShowFlame(false);
  }

  async function controleer() {
    const alleDrieGekozen = gekozenOorzaken.length === 3;
    const alleDrieInTank = tankSlots.every((slot) => slot !== null);
    const gevolgIngevuld = gevolg.trim().length > 4;
    const uitlegIngevuld = uitleg.trim().length > 4;

    if (!alleDrieGekozen) {
      setMelding('Kies eerst 3 oorzaken.');
      setShowFlame(false);
      return;
    }

    if (!alleDrieInTank) {
      setMelding('Sleep jouw 3 gekozen oorzaken in de tank.');
      setShowFlame(false);
      return;
    }

    if (!gevolgIngevuld || !uitlegIngevuld) {
      setMelding(
        'Schrijf ook het gevolg op en leg kort uit waarom jij deze volgorde hebt gekozen.'
      );
      setShowFlame(false);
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
      gekozenOorzaken,
      tankSlots,
      gevolg,
      uitleg,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'basis_lont',
        niveau: profile?.niveau ?? 'basis',
        route: '/basis/klaar/lont',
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
      setShowFlame(false);
      return;
    }

    await loadTeacherFeedback(user.id);

    setShowFlame(true);
    setMelding(
      'Goed gedaan! Je hebt 3 oorzaken gekozen, in volgorde gezet en het gevolg uitgelegd.'
    );
  }

  if (loadingPage) {
    return (
      <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-lg text-stone-700">Pagina laden...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-orange-700">
            Klaaropdracht • basis
          </p>
          <h1 className="mb-4 text-4xl font-bold">🧨 Bouw je eigen tank</h1>
          <p className="text-lg leading-8 text-stone-700">
            Kies 3 oorzaken van de Tweede Wereldoorlog, zet ze in de tank en
            schrijf op wat het gevolg is.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">Stap 1 — Kies 3 oorzaken</h2>
          <p className="mb-4 text-stone-700">
            Kies precies drie oorzaken. Daarna kun je ze in de tank slepen.
          </p>

          <div className="flex flex-wrap gap-3">
            {beschikbareOorzaken.map((oorzaak) => {
              const geselecteerd = gekozenOorzaken.includes(oorzaak);

              return (
                <button
                  key={oorzaak}
                  onClick={() => toggleOorzaak(oorzaak)}
                  className={`rounded-2xl px-4 py-3 font-semibold transition ${
                    geselecteerd
                      ? 'bg-orange-600 text-white'
                      : 'bg-stone-200 hover:bg-stone-300'
                  }`}
                >
                  {oorzaak}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-sm text-stone-600">
            Gekozen: <strong>{gekozenOorzaken.length}/3</strong>
          </p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 2 — Sleep de oorzaken in de tank
          </h2>
          <p className="mb-4 text-stone-700">
            Zet jouw drie oorzaken in een logische volgorde in de tank.
          </p>

          <div className="mb-6 flex flex-wrap gap-3">
            {gekozenOorzaken.map((oorzaak) => {
              const zitAlInTank = tankSlots.includes(oorzaak);

              return (
                <div
                  key={oorzaak}
                  draggable
                  onDragStart={() => setDraggedCause(oorzaak)}
                  className={`rounded-2xl px-4 py-3 font-semibold shadow-sm ${
                    zitAlInTank
                      ? 'cursor-not-allowed bg-stone-300 text-stone-600'
                      : 'cursor-grab bg-amber-200 text-stone-900'
                  }`}
                >
                  {oorzaak}
                </div>
              );
            })}
          </div>

          <div className="mx-auto max-w-4xl">
            <div className="relative h-[560px]">
              {showFlame && (
                <div className="pointer-events-none absolute right-[-6px] top-[118px] z-30">
                  <Flame />
                </div>
              )}

              <div className="absolute right-[72px] top-[138px] z-20 h-5 w-44 rounded-r-full border-4 border-stone-700 bg-green-800" />

              <div className="absolute right-[250px] top-[98px] z-20 h-28 w-72 rounded-[999px] border-4 border-stone-700 bg-green-700 shadow-md">
                <div className="absolute left-12 top-8 h-6 w-24 rounded-full bg-green-800" />
                <div className="absolute right-12 top-8 h-6 w-16 rounded-full bg-green-800" />
              </div>

              <div className="absolute left-[40px] right-[40px] top-[170px] z-10 rounded-[3rem] border-4 border-stone-700 bg-green-700 px-6 py-6 shadow-lg">
                <div className="rounded-[2.5rem] border-4 border-stone-800 bg-green-900 px-5 py-5">
                  <div className="grid gap-4">
                    {tankSlots.map((slot, index) => (
                      <div
                        key={index}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDrop(index)}
                        className="flex min-h-[84px] items-center justify-center rounded-3xl border-2 border-dashed border-white/60 bg-white/10 px-4 text-center"
                      >
                        {slot ? (
                          <button
                            onClick={() => haalUitTank(index)}
                            className="rounded-2xl bg-white px-4 py-3 font-semibold text-stone-900 shadow-sm transition hover:bg-stone-100"
                          >
                            {slot}
                          </button>
                        ) : (
                          <span className="font-semibold text-white/90">
                            Plaats {index + 1}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="absolute bottom-[10px] left-[70px] right-[70px] z-0 rounded-[999px] border-4 border-stone-800 bg-stone-800 px-8 py-5 shadow-md">
                <div className="flex items-center justify-between">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-16 w-16 rounded-full border-4 border-stone-900 bg-stone-500"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm text-stone-600">
            Klik op een kaartje in de tank om het weer weg te halen.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 3 — Schrijf het gevolg op
          </h2>
          <p className="mb-3 text-stone-700">
            Wat is het gevolg van deze oorzaken?
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Door deze oorzaken ...</strong>
          </p>

          <textarea
            value={gevolg}
            onChange={(e) => setGevolg(e.target.value)}
            className="min-h-[120px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Door deze oorzaken ..."
          />
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Stap 4 — Leg de volgorde uit
          </h2>
          <p className="mb-3 text-stone-700">
            Leg kort uit waarom jij deze volgorde hebt gekozen.
          </p>
          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Eerst ... Daarna ... Daardoor ...</strong>
          </p>

          <textarea
            value={uitleg}
            onChange={(e) => setUitleg(e.target.value)}
            className="min-h-[140px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Eerst ... Daarna ... Daardoor ..."
          />
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <button
            onClick={controleer}
            disabled={saving}
            className="rounded-2xl bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
          >
            {saving ? 'Bezig met opslaan...' : 'Controleer mijn opdracht'}
          </button>

          {melding && (
            <div className="mt-4 rounded-2xl bg-stone-100 p-4">
              <p className="font-semibold text-stone-700">{melding}</p>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-blue-900">
            Feedback van je docent
          </h2>

          {loadingTeacherFeedback ? (
            <p className="mt-3 text-stone-700">Feedback laden...</p>
          ) : teacherFeedback ? (
            <div className="mt-3">
              <p className="whitespace-pre-wrap text-stone-800">
                {teacherFeedback}
              </p>

              {teacherFeedbackDate && (
                <p className="mt-2 text-sm text-stone-600">
                  Gegeven op:{' '}
                  {new Date(teacherFeedbackDate).toLocaleString('nl-NL')}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-stone-700">
              Er is nog geen feedback van je docent voor deze opdracht.
            </p>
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
