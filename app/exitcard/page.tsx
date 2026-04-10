'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Profile = {
  full_name: string | null;
  naam: string | null;
};

export default function ExitcardPage() {
  const [profileNaam, setProfileNaam] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);

  const [oorzaak1, setOorzaak1] = useState('');
  const [oorzaak2, setOorzaak2] = useState('');
  const [causaleUitleg, setCausaleUitleg] = useState('');
  const [vervolgKeuze, setVervolgKeuze] = useState('');
  const [websiteScore, setWebsiteScore] = useState(3);
  const [vraag, setVraag] = useState('');
  const [fijn, setFijn] = useState('');
  const [verbetering, setVerbetering] = useState('');
  const [loading, setLoading] = useState(false);
  const [melding, setMelding] = useState('');

  useEffect(() => {
    async function loadProfile() {
      setProfileLoading(true);
      setMelding('');

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setMelding('Je bent niet ingelogd. Log opnieuw in.');
        setProfileLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('full_name, naam')
        .eq('id', user.id)
        .maybeSingle<Profile>();

      if (profileError) {
        setMelding('Je profiel kon niet worden geladen.');
        setProfileLoading(false);
        return;
      }

      const gevondenNaam =
        profile?.full_name?.trim() || profile?.naam?.trim() || '';

      if (!gevondenNaam) {
        setMelding(
          'Er staat geen naam in je profiel. Vul eerst je naam in op je profielpagina.'
        );
        setProfileLoading(false);
        return;
      }

      setProfileNaam(gevondenNaam);
      setProfileLoading(false);
    }

    loadProfile();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMelding('');

    if (
      !oorzaak1 ||
      !oorzaak2 ||
      !causaleUitleg ||
      !vervolgKeuze ||
      !vraag ||
      !fijn ||
      !verbetering
    ) {
      setMelding('Vul eerst alle onderdelen van de exitcard in.');
      return;
    }

    if (!profileNaam) {
      setMelding(
        'Je naam kon niet uit je profiel worden gehaald. Controleer je profielpagina.'
      );
      return;
    }

    setLoading(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setLoading(false);
      setMelding(
        'Je bent niet ingelogd. Log opnieuw in en probeer het nog eens.'
      );
      return;
    }

    const { error } = await supabase.from('exitcards').insert([
      {
        user_id: user.id,
        naam: profileNaam,
        oorzaak_1: oorzaak1,
        oorzaak_2: oorzaak2,
        causale_uitleg: causaleUitleg,
        vervolg_keuze: vervolgKeuze,
        website_score: websiteScore,
        vraag,
        fijn_aan_website_of_les: fijn,
        verbeterpunt_website_of_les: verbetering,
      },
    ]);

    setLoading(false);

    if (error) {
      setMelding('Opslaan mislukt: ' + error.message);
      return;
    }

    setOorzaak1('');
    setOorzaak2('');
    setCausaleUitleg('');
    setVervolgKeuze('');
    setWebsiteScore(3);
    setVraag('');
    setFijn('');
    setVerbetering('');
    setMelding('Je exitcard is ingeleverd.');
  }

  function smiley(score: number) {
    if (score <= 2) return '☹';
    if (score === 3) return '😐';
    if (score === 4) return '🙂';
    return '😄';
  }

  return (
    <main className="min-h-screen bg-stone-100 px-4 py-6 text-stone-900 md:px-6 md:py-10">
      <div className="mx-auto max-w-4xl space-y-8">
        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => (window.location.href = '/')}
              className="rounded-2xl bg-stone-900 px-5 py-3 font-semibold text-white transition hover:bg-stone-800"
            >
              Terug naar home
            </button>
          </div>

          <h1 className="mt-6 text-4xl font-bold">Exitcard</h1>
          <p className="mt-3 text-stone-700">
            Vul aan het einde van de les deze exitcard in.
          </p>

          {!profileLoading && profileNaam && (
            <div className="mt-4 rounded-2xl bg-stone-100 p-4">
              Ingelogd als: <span className="font-semibold">{profileNaam}</span>
            </div>
          )}
        </section>

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">
              Noem 2 oorzaken van de Tweede Wereldoorlog die je hebt geleerd
            </h2>

            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block font-semibold">
                  Eerste oorzaak
                </label>
                <textarea
                  value={oorzaak1}
                  onChange={(e) => setOorzaak1(e.target.value)}
                  className="min-h-[110px] w-full rounded-2xl border border-stone-300 p-4 outline-none"
                  placeholder="Typ hier de eerste oorzaak"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Tweede oorzaak
                </label>
                <textarea
                  value={oorzaak2}
                  onChange={(e) => setOorzaak2(e.target.value)}
                  className="min-h-[110px] w-full rounded-2xl border border-stone-300 p-4 outline-none"
                  placeholder="Typ hier de tweede oorzaak"
                />
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">
              Kies één oorzaak en leg uit hoe deze heeft bijgedragen aan het
              ontstaan van de Tweede Wereldoorlog
            </h2>

            <p className="mt-3 text-stone-700">
              Gebruik bijvoorbeeld woorden als: daardoor, waardoor, dit leidde
              tot.
            </p>

            <textarea
              value={causaleUitleg}
              onChange={(e) => setCausaleUitleg(e.target.value)}
              className="mt-6 min-h-[160px] w-full rounded-2xl border border-stone-300 p-4 outline-none"
              placeholder="Typ hier je uitleg"
            />
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">
              Welke vraag heb jij nog over oorzaken en gevolgen?
            </h2>

            <textarea
              value={vraag}
              onChange={(e) => setVraag(e.target.value)}
              className="mt-6 min-h-[140px] w-full rounded-2xl border border-stone-300 p-4 outline-none"
              placeholder="Typ hier je vraag"
            />
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">Na deze les wil ik</h2>

            <div className="mt-6 space-y-3">
              {[
                'A - De uitleg nog 1 keer horen',
                'B - Meer voorbeelden krijgen',
                'C - Meer oefeningen maken',
                'D - De leerstof thuis nog even bekijken',
                'E - Overgaan naar nieuwe leerstof',
              ].map((optie) => (
                <label
                  key={optie}
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4"
                >
                  <input
                    type="radio"
                    name="vervolgKeuze"
                    value={optie}
                    checked={vervolgKeuze === optie}
                    onChange={(e) => setVervolgKeuze(e.target.value)}
                  />
                  <span>{optie}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">
              In hoeverre heeft deze les/website jou geholpen om oorzaken en
              gevolgen te begrijpen?
            </h2>

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between text-sm text-stone-700">
                <span>1 = helemaal niet</span>
                <span>5 = heel goed</span>
              </div>

              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={websiteScore}
                onChange={(e) => setWebsiteScore(Number(e.target.value))}
                className="w-full"
              />

              <div className="mt-6 flex items-center justify-between">
                <span className="text-4xl">☹</span>
                <div className="text-center">
                  <div className="text-5xl">{smiley(websiteScore)}</div>
                  <p className="mt-2 font-semibold">Score: {websiteScore}/5</p>
                </div>
                <span className="text-4xl">😄</span>
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">
              Wat vond je fijn of goed werken aan de website of de les?
            </h2>

            <textarea
              value={fijn}
              onChange={(e) => setFijn(e.target.value)}
              className="mt-6 min-h-[140px] w-full rounded-2xl border border-stone-300 p-4 outline-none"
              placeholder="Typ hier wat je fijn vond"
            />
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">
              Wat zou je de volgende keer anders willen zien aan de website of
              de les?
            </h2>

            <textarea
              value={verbetering}
              onChange={(e) => setVerbetering(e.target.value)}
              className="mt-6 min-h-[140px] w-full rounded-2xl border border-stone-300 p-4 outline-none"
              placeholder="Typ hier je tip of verbeterpunt"
            />
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <button
              type="submit"
              disabled={loading || profileLoading}
              className="rounded-2xl bg-amber-700 px-6 py-3 font-semibold text-white transition hover:bg-amber-800 disabled:opacity-60"
            >
              {loading ? 'Bezig met inleveren...' : 'Inleveren'}
            </button>

            {melding && (
              <div className="mt-4 rounded-2xl bg-stone-100 p-4 text-stone-900">
                {melding}
              </div>
            )}
          </section>
        </form>
      </div>
    </main>
  );
}
