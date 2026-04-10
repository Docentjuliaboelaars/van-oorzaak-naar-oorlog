import Link from 'next/link';

export default function BasisKlaarPagina() {
  return (
    <main className="min-h-screen bg-amber-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-4 text-3xl font-bold text-slate-800">
          Klaaropdrachten (Basis)
        </h1>

        <p className="mb-8 text-lg text-slate-700">
          Kies één van de onderstaande opdrachten.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/basis/klaar/fout-of-goed"
            className="rounded-2xl bg-white p-6 shadow hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Fout of goed
            </h2>
            <p className="mt-2 text-slate-600">
              Bepaal of uitspraken kloppen en leg uit waarom.
            </p>
          </Link>

          <Link
            href="/basis/klaar/lont"
            className="rounded-2xl bg-white p-6 shadow hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold text-slate-800">Lont</h2>
            <p className="mt-2 text-slate-600">
              Werk verder met oorzaken en gevolgen.
            </p>
          </Link>

          <Link
            href="/basis/klaar/rol"
            className="rounded-2xl bg-white p-6 shadow hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold text-slate-800">Rol</h2>
            <p className="mt-2 text-slate-600">
              Denk na over de rol van personen of landen.
            </p>
          </Link>

          <Link
            href="/basis/klaar/wat-als"
            className="rounded-2xl bg-white p-6 shadow hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold text-slate-800">Wat als?</h2>
            <p className="mt-2 text-slate-600">
              Denk na over een andere afloop van de geschiedenis.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
