'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../../../lib/supabase';

type Antwoorden = {
  vraag1: string;
  vraag2: string;
  vraag3: string;
  vraag4: string;
  vraag5: string;
};

type Begrippen = {
  vraag1: string;
  vraag2: string;
  vraag3: string;
  vraag4: string;
  vraag5: string;
};

export default function KaderFoutOfGoedPage() {
  const [antwoorden, setAntwoorden] = useState<Antwoorden>({
    vraag1: '',
    vraag2: '',
    vraag3: '',
    vraag4: '',
    vraag5: '',
  });

  const [begrippen, setBegrippen] = useState<Begrippen>({
    vraag1: '',
    vraag2: '',
    vraag3: '',
    vraag4: '',
    vraag5: '',
  });

  const [uitleg1, setUitleg1] = useState('');
  const [uitleg2, setUitleg2] = useState('');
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
        .eq('opdracht', 'kader_fout_of_goed')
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

  const setAntwoord = (vraag: keyof Antwoorden, waarde: string) => {
    setAntwoorden((prev) => ({ ...prev, [vraag]: waarde }));
  };

  const setBegrip = (vraag: keyof Begrippen, waarde: string) => {
    setBegrippen((prev) => ({ ...prev, [vraag]: waarde }));
  };

  const controleer = async () => {
    const allesBeantwoord =
      antwoorden.vraag1 &&
      antwoorden.vraag2 &&
      antwoorden.vraag3 &&
      antwoorden.vraag4 &&
      antwoorden.vraag5 &&
      begrippen.vraag1 &&
      begrippen.vraag2 &&
      begrippen.vraag3 &&
      begrippen.vraag4 &&
      begrippen.vraag5;

    const uitlegGoed = uitleg1.trim().length > 3 && uitleg2.trim().length > 3;

    if (!(allesBeantwoord && uitlegGoed)) {
      setMelding(
        'Nog niet alles is ingevuld. Kies bij elke zin goed of fout, kies oorzaak, gevolg of allebei, en leg 2 antwoorden uit.'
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
      antwoorden,
      begrippen,
      uitleg1,
      uitleg2,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'kader_fout_of_goed',
        niveau: profile?.niveau ?? 'kader',
        route: '/kader/klaar/fout-of-goed',
        rol: 'leerling',
        antwoorden: JSON.stringify(antwoordObject),
        uitleg: `${uitleg1}\n\n${uitleg2}`,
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
      'Goed gedaan! Je hebt nagedacht over goed of fout, oorzaak en gevolg.'
    );
  };

  const vragen = [
    {
      tekst:
        'Door het Verdrag van Versailles waren veel mensen in Duitsland boos en ontevreden.',
      key: 'vraag1',
    },
    {
      tekst:
        'De economische crisis maakte het leven voor veel mensen moeilijker.',
      key: 'vraag2',
    },
    {
      tekst: 'Andere landen grepen Hitler meteen hard aan.',
      key: 'vraag3',
    },
    {
      tekst: 'Duitsland maakte het leger steeds sterker.',
      key: 'vraag4',
    },
    {
      tekst: 'Er waren meerdere oorzaken voor de oorlog.',
      key: 'vraag5',
    },
  ];

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-700">
            Klaaropdracht • kader
          </p>
          <h1 className="mb-4 text-4xl font-bold">✅❌ Fout of goed?</h1>
          <p className="text-lg leading-8 text-stone-700">
            Lees elke zin goed. Kies of de zin <strong>goed</strong> of{' '}
            <strong>fout</strong> is. Kies daarna of het vooral gaat over een{' '}
            <strong>oorzaak</strong>, een <strong>gevolg</strong> of{' '}
            <strong>allebei</strong>.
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

        <div className="rounded-3xl bg-amber-50 p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-bold">Hulp</h2>
          <p className="mb-2 text-stone-700">
            <strong>Oorzaak</strong> = waardoor iets gebeurt
          </p>
          <p className="mb-2 text-stone-700">
            <strong>Gevolg</strong> = wat er daarna gebeurt
          </p>
          <p className="text-stone-700">
            <strong>Allebei</strong> = in de zin zie je oorzaak én gevolg
          </p>
        </div>

        <div className="space-y-6">
          {vragen.map((vraag, index) => (
            <div key={vraag.key} className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="mb-4 text-lg font-semibold">
                {index + 1}. {vraag.tekst}
              </p>

              <div className="mb-5 flex gap-4">
                <button
                  onClick={() =>
                    setAntwoord(vraag.key as keyof Antwoorden, 'goed')
                  }
                  className={`rounded-2xl px-4 py-2 font-semibold ${
                    antwoorden[vraag.key as keyof Antwoorden] === 'goed'
                      ? 'bg-green-600 text-white'
                      : 'bg-stone-200'
                  }`}
                >
                  Goed
                </button>

                <button
                  onClick={() =>
                    setAntwoord(vraag.key as keyof Antwoorden, 'fout')
                  }
                  className={`rounded-2xl px-4 py-2 font-semibold ${
                    antwoorden[vraag.key as keyof Antwoorden] === 'fout'
                      ? 'bg-red-600 text-white'
                      : 'bg-stone-200'
                  }`}
                >
                  Fout
                </button>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-stone-700">
                  Waar gaat deze zin vooral over?
                </p>

                <div className="flex flex-wrap gap-3">
                  {['oorzaak', 'gevolg', 'allebei'].map((optie) => (
                    <button
                      key={optie}
                      onClick={() =>
                        setBegrip(vraag.key as keyof Begrippen, optie)
                      }
                      className={`rounded-2xl px-4 py-2 text-sm font-semibold ${
                        begrippen[vraag.key as keyof Begrippen] === optie
                          ? 'bg-amber-600 text-white'
                          : 'bg-stone-200'
                      }`}
                    >
                      {optie}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">Leg 2 antwoorden uit</h2>

          <p className="mb-3 text-stone-700">
            Kies 2 zinnen. Leg uit waarom jij <strong>goed</strong> of{' '}
            <strong>fout</strong> hebt gekozen.
          </p>

          <p className="mb-3 text-sm text-stone-600">
            Hulpzin:{' '}
            <strong>Ik kies ... want ... Dit gaat vooral over ... .</strong>
          </p>

          <textarea
            value={uitleg1}
            onChange={(e) => setUitleg1(e.target.value)}
            className="mb-4 min-h-[130px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Uitleg 1"
          />

          <textarea
            value={uitleg2}
            onChange={(e) => setUitleg2(e.target.value)}
            className="min-h-[130px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Uitleg 2"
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

        <div>
          <a
            href="/kader/klaar"
            className="inline-block text-sm font-semibold text-amber-700"
          >
            ← Terug naar klaar-opdrachten
          </a>
        </div>
      </div>
    </main>
  );
}
