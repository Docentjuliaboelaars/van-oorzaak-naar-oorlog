'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function NulmetingPage() {
  const [niveau, setNiveau] = useState('');
  const [vraag1, setVraag1] = useState('');
  const [vraag2, setVraag2] = useState('');
  const [vraag3, setVraag3] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [volgendeRoute, setVolgendeRoute] = useState('');

  // PAS DEZE ROUTES AAN ALS JOUW MAPPEN ANDERS HETEN
  const routes = {
    basisTank: '/basis/tank',
    kaderTank: '/kader/tank',
    basisExtra: '/basis/extra',
    kaderExtra: '/kader/extra',
  };

  function controleerNulmeting() {
    if (!niveau) {
      setFeedback('Kies eerst of jij basis of kader doet.');
      setScore(null);
      setVolgendeRoute('');
      return;
    }

    if (!vraag1 || !vraag2 || !vraag3) {
      setFeedback('Beantwoord eerst alle vragen.');
      setScore(null);
      setVolgendeRoute('');
      return;
    }

    let punten = 0;

    if (vraag1 === 'verdrag van versailles') punten++;
    if (vraag2 === 'economische crisis') punten++;
    if (vraag3 === 'hitler') punten++;

    setScore(punten);

    if (punten >= 2) {
      if (niveau === 'basis') {
        setFeedback(
          `Goed gedaan! Je hebt ${punten} van de 3 vragen goed. Je mag door naar de tank-opdracht van basis.`
        );
        setVolgendeRoute(routes.basisTank);
      } else {
        setFeedback(
          `Goed gedaan! Je hebt ${punten} van de 3 vragen goed. Je mag door naar de tank-opdracht van kader.`
        );
        setVolgendeRoute(routes.kaderTank);
      }
    } else {
      if (niveau === 'basis') {
        setFeedback(
          `Je hebt ${punten} van de 3 vragen goed. Maak eerst de extra opdracht van basis. Daarna ga je naar de tank-opdracht.`
        );
        setVolgendeRoute(routes.basisExtra);
      } else {
        setFeedback(
          `Je hebt ${punten} van de 3 vragen goed. Maak eerst de extra opdracht van kader. Daarna ga je naar de tank-opdracht.`
        );
        setVolgendeRoute(routes.kaderExtra);
      }
    }
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
            Nulmeting
          </p>
          <h1 className="mb-4 text-4xl font-bold">Wat weet jij al?</h1>
          <p className="text-lg leading-8 text-stone-700">
            Maak eerst deze nulmeting. Zo kijken we wat jij al weet over de
            oorzaken van de Tweede Wereldoorlog.
          </p>
        </div>

        <div className="mb-6 rounded-3xl border-l-8 border-blue-600 bg-blue-50 p-6 shadow-sm">
          <h2 className="mb-2 text-2xl font-bold text-blue-900">Leerdoel</h2>
          <p className="leading-7 text-stone-800">
            Ik kan laten zien wat ik al weet over oorzaken van de Tweede
            Wereldoorlog.
          </p>
        </div>

        <div className="mb-8 rounded-3xl border-l-8 border-green-600 bg-green-50 p-6 shadow-sm">
          <h2 className="mb-2 text-2xl font-bold text-green-900">
            Wat moet je doen?
          </h2>
          <p className="leading-7 text-stone-800">
            Kies eerst of jij basis of kader doet. Beantwoord daarna alle drie
            de vragen. Klik op <strong>Controleer mijn antwoorden</strong>. De
            website zegt daarna waar jij heen moet.
          </p>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Jouw niveau</h2>
            <p className="mb-4 text-stone-700">Kies welk niveau jij doet.</p>

            <div className="space-y-3">
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="niveau"
                  value="basis"
                  checked={niveau === 'basis'}
                  onChange={(e) => setNiveau(e.target.value)}
                  className="mr-3"
                />
                Basis
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="niveau"
                  value="kader"
                  checked={niveau === 'kader'}
                  onChange={(e) => setNiveau(e.target.value)}
                  className="mr-3"
                />
                Kader
              </label>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Vraag 1</h2>
            <p className="mb-4 text-stone-700">
              Welk begrip hoort goed bij de onvrede in Duitsland na de Eerste
              Wereldoorlog?
            </p>

            <div className="space-y-3">
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag1"
                  value="verdrag van versailles"
                  checked={vraag1 === 'verdrag van versailles'}
                  onChange={(e) => setVraag1(e.target.value)}
                  className="mr-3"
                />
                Het Verdrag van Versailles
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag1"
                  value="d-day"
                  checked={vraag1 === 'd-day'}
                  onChange={(e) => setVraag1(e.target.value)}
                  className="mr-3"
                />
                D-Day
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag1"
                  value="marshallplan"
                  checked={vraag1 === 'marshallplan'}
                  onChange={(e) => setVraag1(e.target.value)}
                  className="mr-3"
                />
                Het Marshallplan
              </label>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Vraag 2</h2>
            <p className="mb-4 text-stone-700">
              Welke oorzaak zorgde voor veel armoede en werkloosheid in de jaren
              voor de Tweede Wereldoorlog?
            </p>

            <div className="space-y-3">
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag2"
                  value="economische crisis"
                  checked={vraag2 === 'economische crisis'}
                  onChange={(e) => setVraag2(e.target.value)}
                  className="mr-3"
                />
                De economische crisis
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag2"
                  value="vakantie"
                  checked={vraag2 === 'vakantie'}
                  onChange={(e) => setVraag2(e.target.value)}
                  className="mr-3"
                />
                Vakantie
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag2"
                  value="speelplaats"
                  checked={vraag2 === 'speelplaats'}
                  onChange={(e) => setVraag2(e.target.value)}
                  className="mr-3"
                />
                Speelplaats
              </label>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Vraag 3</h2>
            <p className="mb-4 text-stone-700">
              Wie speelde een belangrijke rol bij het ontstaan van de Tweede
              Wereldoorlog?
            </p>

            <div className="space-y-3">
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag3"
                  value="hitler"
                  checked={vraag3 === 'hitler'}
                  onChange={(e) => setVraag3(e.target.value)}
                  className="mr-3"
                />
                Hitler
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag3"
                  value="willem alexander"
                  checked={vraag3 === 'willem alexander'}
                  onChange={(e) => setVraag3(e.target.value)}
                  className="mr-3"
                />
                Willem-Alexander
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag3"
                  value="floris v"
                  checked={vraag3 === 'floris v'}
                  onChange={(e) => setVraag3(e.target.value)}
                  className="mr-3"
                />
                Floris V
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/"
              className="rounded-2xl bg-stone-300 px-5 py-3 font-semibold text-stone-900 transition hover:bg-stone-400"
            >
              Terug naar home
            </Link>

            <button
              onClick={controleerNulmeting}
              className="rounded-2xl bg-amber-700 px-5 py-3 font-semibold text-white transition hover:bg-amber-800"
            >
              Controleer mijn antwoorden
            </button>
          </div>

          {feedback && (
            <div
              className={`rounded-3xl p-5 shadow-sm ${
                score !== null && score >= 2
                  ? 'bg-green-100 text-green-900'
                  : 'bg-red-100 text-red-900'
              }`}
            >
              <p className="font-semibold">{feedback}</p>

              {score !== null && (
                <p className="mt-2">Jouw score: {score} van de 3 goed.</p>
              )}

              {volgendeRoute && (
                <div className="mt-4">
                  <Link
                    href={volgendeRoute}
                    className="inline-block rounded-2xl bg-stone-900 px-5 py-3 font-semibold text-white transition hover:bg-stone-700"
                  >
                    Ga verder
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
