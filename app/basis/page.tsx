'use client';

import Link from 'next/link';

export default function BasisStartPage() {
  return (
    <main className="min-h-screen bg-orange-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-4 text-3xl font-bold text-slate-800">Basis</h1>
        <p className="mb-8 text-lg text-slate-700">
          Kies hieronder waar je naartoe wilt in de basisroute.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/begrippen"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Begrippenlijst
            </h2>
            <p className="mt-2 text-slate-600">
              Bekijk de belangrijkste begrippen.
            </p>
          </Link>

          <Link
            href="/theorie-basis"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">Theorie</h2>
            <p className="mt-2 text-slate-600">
              Bekijk de uitleg en leer de belangrijkste theorie.
            </p>
          </Link>

          <Link
            href="/basis/oefening"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">Oefening</h2>
            <p className="mt-2 text-slate-600">
              Oefen met oorzaken en gevolgen.
            </p>
          </Link>

          <Link
            href="/basis/nulmeting"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">Nulmeting</h2>
            <p className="mt-2 text-slate-600">Maak de nulmeting.</p>
          </Link>

          <Link
            href="/basis/bom"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Hoofdopdracht
            </h2>
            <p className="mt-2 text-slate-600">
              Maak de interactieve opdracht.
            </p>
          </Link>

          <Link
            href="/samenwerking-basis"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Samenwerkingsopdracht
            </h2>
            <p className="mt-2 text-slate-600">
              Werk samen en bespreek jullie antwoorden.
            </p>
          </Link>

          <Link
            href="/feedback"
            className="rounded-2xl bg-blue-100 p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Bekijk feedback
            </h2>
            <p className="mt-2 text-slate-600">
              Lees hier de feedback van je docent op jouw opdrachten.
            </p>
          </Link>

          <Link
            href="/basis/klaar"
            className="rounded-2xl bg-orange-100 p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Klaaropdrachten
            </h2>
            <p className="mt-2 text-slate-600">
              Klaar? Kies een extra uitdaging.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
