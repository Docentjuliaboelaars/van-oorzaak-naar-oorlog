'use client';

import Link from 'next/link';

export default function KaderStartPage() {
  return (
    <main className="min-h-screen bg-green-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-4 text-3xl font-bold text-slate-800">Kader</h1>
        <p className="mb-8 text-lg text-slate-700">
          Kies hieronder waar je naartoe wilt in de kaderroute.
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
            href="/theorie-kader"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">Theorie</h2>
            <p className="mt-2 text-slate-600">
              Bekijk de uitleg en leer de belangrijkste theorie.
            </p>
          </Link>

          <Link
            href="/kader/oefening"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">Oefening</h2>
            <p className="mt-2 text-slate-600">
              Oefen met oorzaken en gevolgen.
            </p>
          </Link>

          <Link
            href="/kader/nulmeting"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">Nulmeting</h2>
            <p className="mt-2 text-slate-600">Maak de nulmeting.</p>
          </Link>

          <Link
            href="/kader/bom"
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
            href="/samenwerking-kader"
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
            href="/kader/klaar"
            className="rounded-2xl bg-green-100 p-6 shadow transition hover:shadow-lg md:col-span-2"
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
