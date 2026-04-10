'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      router.push('/login');
    }
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Digitale leeromgeving
          </p>

          <h1 className="mb-4 text-4xl font-bold">
            Oorzaken en gevolgen van de Tweede Wereldoorlog
          </h1>

          <p className="mb-6 text-lg leading-8 text-stone-700">
            Welkom terug! Je bent ingelogd. Ga verder met jouw opdrachten of
            bekijk de feedback van je docent.
          </p>

          {/* KNOPPEN */}
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              href="/niveau"
              className="inline-block rounded-2xl bg-stone-900 px-6 py-3 font-semibold text-white transition hover:bg-stone-800 text-center"
            >
              Ga naar opdrachten
            </Link>

            <Link
              href="/feedback"
              className="inline-block rounded-2xl border border-stone-300 px-6 py-3 font-semibold text-stone-800 transition hover:bg-stone-100 text-center"
            >
              Bekijk feedback
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
