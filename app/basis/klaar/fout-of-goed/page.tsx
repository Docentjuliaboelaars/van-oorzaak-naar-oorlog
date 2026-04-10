'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../../../lib/supabase';

type Antwoorden = {
  vraag1: string;
  vraag2: string;
  vraag3: string;
};

type SavedAntwoorden = {
  vraag1?: string;
  vraag2?: string;
  vraag3?: string;
  uitleg?: string;
};

export default function BasisFoutOfGoedPage() {
  const [antwoorden, setAntwoorden] = useState<Antwoorden>({
    vraag1: '',
    vraag2: '',
    vraag3: '',
  });

  const [uitleg, setUitleg] = useState('');
  const [melding, setMelding] = useState('');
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
      .eq('opdracht', 'basis_fout_of_goed')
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

    setAntwoorden({
      vraag1: parsedAntwoorden.vraag1 ?? '',
      vraag2: parsedAntwoorden.vraag2 ?? '',
      vraag3: parsedAntwoorden.vraag3 ?? '',
    });

    setUitleg(parsedAntwoorden.uitleg ?? data.uitleg ?? '');
  }

  async function loadTeacherFeedback(currentUserId: string) {
    setLoadingTeacherFeedback(true);

    const { data, error } = await supabase
      .from('submissions')
      .select('feedback_docent, feedback_updated_at')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'basis_fout_of_goed')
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

  const setAntwoord = (vraag: keyof Antwoorden, waarde: string) => {
    setAntwoorden((prev) => ({ ...prev, [vraag]: waarde }));
  };

  const controleer = async () => {
    const allesIngevuld =
      antwoorden.vraag1 &&
      antwoorden.vraag2 &&
      antwoorden.vraag3 &&
      uitleg.trim().length > 3;

    if (!allesIngevuld) {
      setMelding('Vul alle vragen in en leg één antwoord duidelijk uit.');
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
      vraag1: antwoorden.vraag1,
      vraag2: antwoorden.vraag2,
      vraag3: antwoorden.vraag3,
      uitleg,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'basis_fout_of_goed',
        niveau: profile?.niveau ?? 'basis',
        route: '/basis/klaar/fout-of-goed',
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

    await loadTeacherFeedback(user.id);

    setMelding(
      'Goed gedaan! Je hebt nagedacht over welke uitspraken kloppen en waarom.'
    );
  };

  const vragen = [
    {
      tekst:
        'De economische crisis maakte veel mensen ontevreden in Duitsland.',
      key: 'vraag1',
    },
    {
      tekst: 'Het Verdrag van Versailles zorgde voor boosheid in Duitsland.',
      key: 'vraag2',
    },
    {
      tekst: 'Hitler wilde vrede en werkte goed samen met andere landen.',
      key: 'vraag3',
    },
  ];

  if (loadingPage) {
    return (
      <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-lg text-stone-700">Pagina laden...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-700">
            Klaaropdracht • basis
          </p>
          <h1 className="mb-4 text-4xl font-bold">🕵️ Fout of goed?</h1>
          <p className="text-lg leading-8 text-stone-700">
            Lees de uitspraken. Kies of ze <strong>goed</strong> of{' '}
            <strong>fout</strong> zijn.
          </p>
        </div>

        <div className="space-y-6">
          {vragen.map((vraag, index) => (
            <div key={vraag.key} className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="mb-4 font-semibold">
                {index + 1}. {vraag.tekst}
              </p>

              <div className="flex gap-4">
                <button
                  onClick={() =>
                    setAntwoord(vraag.key as keyof Antwoorden, 'goed')
                  }
                  className={`rounded-2xl px-4 py-2 font-semibold transition ${
                    antwoorden[vraag.key as keyof Antwoorden] === 'goed'
                      ? 'bg-green-600 text-white'
                      : 'bg-stone-200 hover:bg-stone-300'
                  }`}
                >
                  Goed
                </button>

                <button
                  onClick={() =>
                    setAntwoord(vraag.key as keyof Antwoorden, 'fout')
                  }
                  className={`rounded-2xl px-4 py-2 font-semibold transition ${
                    antwoorden[vraag.key as keyof Antwoorden] === 'fout'
                      ? 'bg-red-600 text-white'
                      : 'bg-stone-200 hover:bg-stone-300'
                  }`}
                >
                  Fout
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">Leg één antwoord uit</h2>
          <p className="mb-3 text-stone-700">
            Kies één uitspraak en leg uit waarom deze goed of fout is.
          </p>

          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Deze uitspraak is ... omdat ...</strong>
          </p>

          <textarea
            value={uitleg}
            onChange={(e) => setUitleg(e.target.value)}
            className="min-h-[140px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Deze uitspraak is ... omdat ..."
          />
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <button
            onClick={controleer}
            disabled={saving}
            className="rounded-2xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
          >
            {saving ? 'Bezig met opslaan...' : 'Controleer mijn antwoorden'}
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
          <a
            href="/basis/klaar"
            className="inline-block text-sm font-semibold text-amber-700"
          >
            ← Terug naar klaar-opdrachten
          </a>
        </div>
      </div>
    </main>
  );
}
