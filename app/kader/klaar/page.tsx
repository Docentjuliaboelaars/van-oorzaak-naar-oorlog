'use client';

import Link from 'next/link';

export default function KaderKlaarPage() {
  return (
    <main className="min-h-screen bg-green-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-4 text-3xl font-bold text-slate-800">
          Klaaropdrachten
        </h1>
        <p className="mb-8 text-lg text-slate-700">
          Klaar? Kies hieronder een extra uitdaging.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/kader/klaar/fout-of-goed"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Fout of goed
            </h2>
            <p className="mt-2 text-slate-600">
              Bekijk uitspraken en bepaal of ze kloppen.
            </p>
          </Link>

          <Link
            href="/kader/klaar/lont"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">Lont</h2>
            <p className="mt-2 text-slate-600">
              Maak een uitgebreide keten van oorzaken en leg uit hoe deze leidt
              tot een gevolg.
            </p>
          </Link>

          <Link
            href="/kader/klaar/wat-als"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Wat als...?
            </h2>
            <p className="mt-2 text-slate-600">
              Denk na over wat er zou gebeuren als twee oorzaken anders waren
              geweest.
            </p>
          </Link>

          <Link
            href="/kader/klaar/rol"
            className="rounded-2xl bg-white p-6 shadow transition hover:shadow-lg"
          >
            <h2 className="text-xl font-semibold text-slate-800">Rol</h2>
            <p className="mt-2 text-slate-600">
              Onderzoek welke rol een persoon, land of gebeurtenis speelde.
            </p>
          </Link>

          <Link
            href="/kader"
            className="rounded-2xl bg-green-100 p-6 shadow transition hover:shadow-lg md:col-span-2"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Terug naar kader
            </h2>
            <p className="mt-2 text-slate-600">
              Ga terug naar het overzicht van de kaderroute.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
