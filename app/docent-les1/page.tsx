'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

export default function DocentLes1Page() {
  const [selected, setSelected] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [melding, setMelding] = useState('');

  const causes = useMemo(
    () => [
      'Verdrag van Versailles',
      'Economische crisis',
      'Opkomst van Hitler',
      'Wapenwedloop',
      'Sterke democratieën',
    ],
    []
  );

  const correct = useMemo(
    () => [
      'Verdrag van Versailles',
      'Economische crisis',
      'Opkomst van Hitler',
      'Wapenwedloop',
    ],
    []
  );

  function toggleCause(cause: string) {
    setShowSuccess(false);
    setMelding('');

    setSelected((prev) =>
      prev.includes(cause)
        ? prev.filter((item) => item !== cause)
        : [...prev, cause]
    );
  }

  function resetVoorbeeld() {
    setSelected([]);
    setShowHint(false);
    setShowSuccess(false);
    setMelding('');
  }

  function checkAnswer() {
    const hasWrong = selected.includes('Sterke democratieën');
    const goodCount = selected.filter((item) => correct.includes(item)).length;

    if (!hasWrong && goodCount === 4 && selected.length === 4) {
      setShowSuccess(true);
      setMelding(
        'Goed. Deze oorzaken hangen samen met het uitbreken van de Tweede Wereldoorlog.'
      );
      return;
    }

    setShowSuccess(false);
    setMelding(
      'Nog niet helemaal goed. Denk opnieuw na over welke oorzaken echt bijdragen aan het uitbreken van de Tweede Wereldoorlog.'
    );
  }

  return (
    <main className="min-h-screen bg-stone-100 px-4 py-6 text-stone-900 md:px-6 md:py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="bg-gradient-to-r from-amber-100 via-stone-100 to-white p-8">
            <div className="flex flex-wrap gap-3">
              <Link
                href="/docent"
                className="rounded-2xl bg-stone-900 px-5 py-3 font-semibold text-white transition hover:bg-stone-800"
              >
                Terug naar docentenpagina
              </Link>

              <Link
                href="/"
                className="rounded-2xl bg-white px-5 py-3 font-semibold text-stone-900 ring-1 ring-stone-300 transition hover:bg-stone-50"
              >
                Terug naar home
              </Link>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-800">
                  Docentenmateriaal
                </p>
                <h1 className="mt-3 text-4xl font-bold md:text-5xl">
                  Lessenoverzicht: oorzaak en gevolg
                </h1>
                <p className="mt-4 max-w-3xl text-lg text-stone-700">
                  Op deze pagina vind je een visueel overzicht van les 1 en les
                  2. Je kunt klassikaal voordoen wat oorzaak en gevolg zijn,
                  laten zien hoe leerlingen causale verbanden herkennen en
                  vooruitkijken naar de opdrachten op de website.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-3xl bg-white/90 p-5 ring-1 ring-stone-200">
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    Doelgroep
                  </p>
                  <p className="mt-2 text-lg font-bold text-stone-900">
                    Leerlingen basis en kader
                  </p>
                </div>

                <div className="rounded-3xl bg-white/90 p-5 ring-1 ring-stone-200">
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    Focus
                  </p>
                  <p className="mt-2 text-lg font-bold text-stone-900">
                    Causaal redeneren over WO2
                  </p>
                </div>

                <div className="rounded-3xl bg-white/90 p-5 ring-1 ring-stone-200">
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    Opbouw
                  </p>
                  <p className="mt-2 text-lg font-bold text-stone-900">
                    Les 1 + Les 2
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
                🎯
              </div>
              <div>
                <h2 className="text-xl font-bold">Hoofddoel</h2>
                <p className="text-sm text-stone-600">
                  Wat staat centraal in beide lessen?
                </p>
              </div>
            </div>
            <p className="mt-4 text-stone-700">
              Leerlingen leren oorzaken en gevolgen herkennen, benoemen en met
              elkaar verbinden binnen het onderwerp van de Tweede Wereldoorlog.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-2xl">
                🧠
              </div>
              <div>
                <h2 className="text-xl font-bold">Vakinhoud</h2>
                <p className="text-sm text-stone-600">Geschiedenis + denken</p>
              </div>
            </div>
            <p className="mt-4 text-stone-700">
              De lessen richten zich op inhoudelijke kennis over oorzaken van
              WO2 én op de deelvaardigheid causale redenering.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-2xl">
                💻
              </div>
              <div>
                <h2 className="text-xl font-bold">Websitegebruik</h2>
                <p className="text-sm text-stone-600">Leren en evalueren</p>
              </div>
            </div>
            <p className="mt-4 text-stone-700">
              Leerlingen werken via de website aan theorie, opdrachten,
              nulmeting, uitlegvragen en exit-tickets.
            </p>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
              1
            </div>
            <div>
              <h2 className="text-2xl font-bold">Les 1: introductie</h2>
              <p className="text-stone-600">
                Oorzaak en gevolg leren herkennen
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-amber-800">Start</p>
              <h3 className="mt-2 text-lg font-bold">Introductie</h3>
              <p className="mt-2 text-stone-700">
                Leg uit dat de les draait om oorzaak en gevolg.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-amber-800">Stap 1</p>
              <h3 className="mt-2 text-lg font-bold">Uitleg begrippen</h3>
              <p className="mt-2 text-stone-700">
                Bespreek wat een oorzaak is en wat een gevolg is.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-amber-800">Stap 2</p>
              <h3 className="mt-2 text-lg font-bold">Voorbeeld voordoen</h3>
              <p className="mt-2 text-stone-700">
                Laat klassikaal zien hoe je oorzaken aan een gevolg koppelt.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-amber-800">Stap 3</p>
              <h3 className="mt-2 text-lg font-bold">Website starten</h3>
              <p className="mt-2 text-stone-700">
                Leerlingen maken een account en beginnen met de nulmeting.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-amber-800">Afsluiting</p>
              <h3 className="mt-2 text-lg font-bold">Exit-ticket</h3>
              <p className="mt-2 text-stone-700">
                Leerlingen reflecteren op causaliteit en hun leeropbrengst.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold">Overzicht leerdoelen</h2>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                Les 1
              </p>
              <p className="mt-3 text-stone-800">
                Leerlingen kunnen uitleggen wat een oorzaak en gevolg is.
              </p>
            </div>

            <div className="rounded-3xl border border-blue-200 bg-blue-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
                Les 1
              </p>
              <p className="mt-3 text-stone-800">
                Leerlingen kunnen minimaal één oorzaak van WO2 herkennen.
              </p>
            </div>

            <div className="rounded-3xl border border-green-200 bg-green-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-green-800">
                Les 1
              </p>
              <p className="mt-3 text-stone-800">
                Leerlingen laten in de nulmeting zien in hoeverre zij causale
                verbanden herkennen.
              </p>
            </div>

            <div className="rounded-3xl border border-purple-200 bg-purple-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-purple-800">
                Les 2
              </p>
              <p className="mt-3 text-stone-800">
                Leerlingen kunnen minimaal drie oorzaken van WO2 benoemen en
                verbanden leggen tussen deze oorzaken.
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">Wat is oorzaak en gevolg?</h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-3xl bg-stone-50 p-5 ring-1 ring-stone-200">
                <p className="text-lg">
                  <strong>Oorzaak</strong> = waardoor iets gebeurt
                </p>
              </div>

              <div className="rounded-3xl bg-stone-50 p-5 ring-1 ring-stone-200">
                <p className="text-lg">
                  <strong>Gevolg</strong> = wat er daarna gebeurt
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">Voorbeelden</h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-6">
                <h3 className="text-xl font-semibold">
                  Voorbeeld uit het dagelijks leven
                </h3>
                <p className="mt-4 text-lg">
                  Het regent → De straat wordt nat.
                </p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-6">
                <h3 className="text-xl font-semibold">
                  Voorbeeld uit de Tweede Wereldoorlog
                </h3>
                <p className="mt-4 text-lg">
                  Ontevredenheid in Duitsland na het Verdrag van Versailles →
                  Spanningen in Europa nemen toe.
                </p>
              </div>
            </div>
          </section>
        </section>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Voorbeeldopdracht les 1</h2>
              <p className="mt-2 text-stone-700">
                Klik de juiste oorzaken aan. Deze voorbeelden zijn anders dan de
                leerlingopdracht.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setShowHint((prev) => !prev)}
                className="rounded-2xl bg-stone-200 px-4 py-3 font-semibold text-stone-900 transition hover:bg-stone-300"
              >
                {showHint ? 'Verberg denkstappen' : 'Toon denkstappen'}
              </button>

              <button
                onClick={resetVoorbeeld}
                className="rounded-2xl bg-stone-900 px-4 py-3 font-semibold text-white transition hover:bg-stone-800"
              >
                Reset voorbeeld
              </button>
            </div>
          </div>

          {showHint && (
            <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-6">
              <h3 className="text-lg font-bold">Denkstappen</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-stone-800">
                <li>
                  Kijk eerst naar het gevolg: wat gebeurt er uiteindelijk?
                </li>
                <li>Denk daarna na: waardoor komt dat?</li>
                <li>Kies de oorzaken die daarbij passen.</li>
                <li>
                  Vraag jezelf af hoe die oorzaken met elkaar samenhangen.
                </li>
              </ol>
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h3 className="text-xl font-semibold">Kies de oorzaken</h3>

              <div className="mt-5 flex flex-wrap gap-3">
                {causes.map((cause) => {
                  const active = selected.includes(cause);

                  return (
                    <button
                      key={cause}
                      onClick={() => toggleCause(cause)}
                      className={`rounded-2xl border px-5 py-3 text-base font-semibold transition ${
                        active
                          ? 'border-amber-700 bg-amber-700 text-white'
                          : 'border-stone-300 bg-white text-stone-900 hover:border-stone-400 hover:bg-stone-50'
                      }`}
                    >
                      {cause}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 rounded-3xl border border-stone-200 bg-stone-50 p-6">
                <h4 className="text-lg font-bold">Gekozen oorzaken</h4>
                {selected.length === 0 ? (
                  <p className="mt-3 text-stone-700">Nog niets geselecteerd.</p>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {selected.map((item) => (
                      <div
                        key={item}
                        className="rounded-2xl bg-white px-4 py-2 text-sm font-medium text-stone-900 ring-1 ring-stone-200"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={checkAnswer}
                  className="rounded-2xl bg-amber-700 px-6 py-3 font-semibold text-white transition hover:bg-amber-800"
                >
                  Controleer
                </button>
              </div>

              {melding && (
                <div
                  className={`mt-5 rounded-3xl p-5 ${
                    showSuccess
                      ? 'bg-green-50 text-green-900 ring-1 ring-green-200'
                      : 'bg-stone-100 text-stone-900 ring-1 ring-stone-200'
                  }`}
                >
                  {melding}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xl font-semibold">Gevolg</h3>
              <div className="mt-5 rounded-3xl border border-stone-200 bg-stone-50 p-6">
                <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
                  <p className="text-lg">
                    <strong>Gevolg:</strong> Het uitbreken van de Tweede
                    Wereldoorlog
                  </p>
                </div>

                <div className="mt-8 flex justify-center">
                  <div className="relative">
                    <TankIcon />

                    {showSuccess && (
                      <div className="pointer-events-none absolute -right-10 top-[72px]">
                        <div className="relative">
                          <div className="h-4 w-12 rounded-full bg-orange-500 blur-[1px]" />
                          <div className="absolute -left-2 -top-2 h-8 w-10 rounded-full bg-yellow-400 opacity-90 blur-[1px]" />
                          <div className="absolute left-4 -top-3 h-9 w-8 rounded-full bg-orange-600 opacity-95 blur-[1px]" />
                          <div className="absolute left-8 -top-1 h-7 w-7 rounded-full bg-red-600 opacity-80 blur-[1px]" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <p className="mt-6 text-center text-sm text-stone-600">
                  De tank is een voorbeeldafbeelding voor het klassikaal
                  voordoen van oorzaken en gevolg.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-2xl">
              2
            </div>
            <div>
              <h2 className="text-2xl font-bold">
                Les 2: verdiepen en toepassen
              </h2>
              <p className="text-stone-600">
                Oorzaken benoemen, selecteren en verbanden uitleggen
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-blue-800">Start</p>
              <h3 className="mt-2 text-lg font-bold">Korte terugblik</h3>
              <p className="mt-2 text-stone-700">
                Herhaal kort wat oorzaak en gevolg betekenen.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-blue-800">Stap 1</p>
              <h3 className="mt-2 text-lg font-bold">Theorie</h3>
              <p className="mt-2 text-stone-700">
                Leerlingen lezen of bekijken de theorie op hun eigen niveau.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-blue-800">Stap 2</p>
              <h3 className="mt-2 text-lg font-bold">Tankopdracht</h3>
              <p className="mt-2 text-stone-700">
                Leerlingen koppelen oorzaken aan het gevolg en maken keuzes.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-blue-800">Stap 3</p>
              <h3 className="mt-2 text-lg font-bold">Uitleg geven</h3>
              <p className="mt-2 text-stone-700">
                Leerlingen leggen uit waarom hun gekozen oorzaken passen.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-sm font-semibold text-blue-800">Afsluiting</p>
              <h3 className="mt-2 text-lg font-bold">Exit-ticket</h3>
              <p className="mt-2 text-stone-700">
                Leerlingen reflecteren op causaliteit en de website.
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">Leerdoelen les 2</h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
                <p className="text-stone-800">
                  Leerlingen kunnen minimaal drie oorzaken van de Tweede
                  Wereldoorlog benoemen.
                </p>
              </div>

              <div className="rounded-3xl border border-blue-200 bg-blue-50 p-5">
                <p className="text-stone-800">
                  Leerlingen kunnen uitleggen hoe oorzaken met elkaar
                  samenhangen.
                </p>
              </div>

              <div className="rounded-3xl border border-green-200 bg-green-50 p-5">
                <p className="text-stone-800">
                  Leerlingen kunnen hun keuzes in de opdracht mondeling of
                  schriftelijk toelichten.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">
              Wat doen leerlingen op de site?
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
                <h3 className="font-bold">Theorie lezen</h3>
                <p className="mt-2 text-stone-700">
                  Basis en kader krijgen een eigen uitleg op niveau.
                </p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
                <h3 className="font-bold">Tankopdracht maken</h3>
                <p className="mt-2 text-stone-700">
                  Oorzaken worden gekoppeld aan het gevolg.
                </p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
                <h3 className="font-bold">Uitleg typen</h3>
                <p className="mt-2 text-stone-700">
                  Leerlingen leggen uit waarom hun antwoord klopt.
                </p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
                <h3 className="font-bold">Feedback ontvangen</h3>
                <p className="mt-2 text-stone-700">
                  De docent kan antwoorden terugzien en feedback geven.
                </p>
              </div>
            </div>
          </section>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">
              Differentiatie basis en kader
            </h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-blue-200 bg-blue-50 p-5">
                <h3 className="font-bold">Basis</h3>
                <p className="mt-2 text-stone-700">
                  Meer sturing, eenvoudigere formuleringen en nadruk op het
                  herkennen van belangrijke oorzaken.
                </p>
              </div>

              <div className="rounded-3xl border border-purple-200 bg-purple-50 p-5">
                <h3 className="font-bold">Kader</h3>
                <p className="mt-2 text-stone-700">
                  Meer verdieping, meer tekst en nadruk op verbanden tussen
                  meerdere oorzaken.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">Waar let je als docent op?</h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
                <h3 className="font-bold">1. Herkennen van oorzaken</h3>
                <p className="mt-2 text-stone-700">
                  Benoemt de leerling echte oorzaken en geen losse feiten?
                </p>
              </div>

              <div className="rounded-3xl border border-green-200 bg-green-50 p-5">
                <h3 className="font-bold">2. Verbanden leggen</h3>
                <p className="mt-2 text-stone-700">
                  Kan de leerling uitleggen hoe de oorzaken samen bijdragen aan
                  het uitbreken van de oorlog?
                </p>
              </div>

              <div className="rounded-3xl border border-rose-200 bg-rose-50 p-5">
                <h3 className="font-bold">3. Taalgebruik</h3>
                <p className="mt-2 text-stone-700">
                  Gebruikt de leerling woorden als <em>daardoor</em>,{' '}
                  <em>waardoor</em> en <em>dit leidde tot</em>?
                </p>
              </div>
            </div>
          </section>
        </section>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold">Wat gaan leerlingen doen?</h2>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <h3 className="font-bold">Stap 1</h3>
              <p className="mt-2 text-stone-700">Een account aanmaken.</p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <h3 className="font-bold">Stap 2</h3>
              <p className="mt-2 text-stone-700">De nulmeting maken.</p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <h3 className="font-bold">Stap 3</h3>
              <p className="mt-2 text-stone-700">
                Oorzaken koppelen aan het gevolg in de tankopdracht.
              </p>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
              <h3 className="font-bold">Stap 4</h3>
              <p className="mt-2 text-stone-700">
                Uitleg geven bij het antwoord.
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">Hoe maak je een account aan?</h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
                <h3 className="font-bold">1</h3>
                <p className="mt-2 text-stone-700">Klik op registreren.</p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
                <h3 className="font-bold">2</h3>
                <p className="mt-2 text-stone-700">
                  Gebruik je eigen naam en je schoolmail.
                </p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
                <h3 className="font-bold">3</h3>
                <p className="mt-2 text-stone-700">
                  Kies het juiste niveau: basis of kader.
                </p>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
                <h3 className="font-bold">4</h3>
                <p className="mt-2 text-stone-700">
                  Log daarna in en start met de opdrachten.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold">Docenttips</h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
                <h3 className="font-bold">Tip 1</h3>
                <p className="mt-2 text-stone-700">
                  Laat leerlingen steeds hardop benoemen waarom iets een oorzaak
                  is en niet alleen een los feit.
                </p>
              </div>

              <div className="rounded-3xl border border-blue-200 bg-blue-50 p-5">
                <h3 className="font-bold">Tip 2</h3>
                <p className="mt-2 text-stone-700">
                  Gebruik signaalwoorden zoals <em>daardoor</em>,{' '}
                  <em>waardoor</em> en <em>dit leidde tot</em>.
                </p>
              </div>

              <div className="rounded-3xl border border-green-200 bg-green-50 p-5">
                <h3 className="font-bold">Tip 3</h3>
                <p className="mt-2 text-stone-700">
                  Bespreek na opdrachten steeds kort waarom een antwoord wel of
                  niet causaal sterk is.
                </p>
              </div>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}

function TankIcon() {
  return (
    <svg
      width="340"
      height="180"
      viewBox="0 0 340 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full max-w-[340px]"
      aria-label="Tank"
      role="img"
    >
      <rect x="96" y="74" width="124" height="44" rx="12" fill="#556B2F" />
      <rect x="132" y="52" width="68" height="26" rx="8" fill="#6B7D3A" />
      <rect x="192" y="58" width="102" height="10" rx="5" fill="#556B2F" />
      <rect x="286" y="55" width="28" height="16" rx="4" fill="#4A5D28" />
      <circle cx="114" cy="130" r="18" fill="#2F2F2F" />
      <circle cx="154" cy="130" r="18" fill="#2F2F2F" />
      <circle cx="194" cy="130" r="18" fill="#2F2F2F" />
      <circle cx="234" cy="130" r="18" fill="#2F2F2F" />
      <rect x="88" y="118" width="154" height="24" rx="12" fill="#3D3D3D" />
      <rect x="120" y="84" width="24" height="16" rx="4" fill="#4A5D28" />
      <rect x="156" y="84" width="24" height="16" rx="4" fill="#4A5D28" />
      <rect x="146" y="42" width="8" height="14" rx="3" fill="#556B2F" />
    </svg>
  );
}
