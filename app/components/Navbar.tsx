'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function Navbar() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function checkUser() {
    const { data } = await supabase.auth.getUser();
    setUser(data.user);
  }

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-lg font-bold text-stone-900">
          Digitale leeromgeving WO2
        </Link>

        <nav className="flex flex-wrap gap-3">
          {/* Alleen zichtbaar als ingelogd */}
          {user && (
            <>
              <Link
                href="/basis"
                className="rounded-2xl bg-amber-100 px-4 py-2 font-semibold text-amber-900 transition hover:bg-amber-200"
              >
                Basis
              </Link>

              <Link
                href="/kader"
                className="rounded-2xl bg-green-100 px-4 py-2 font-semibold text-green-900 transition hover:bg-green-200"
              >
                Kader
              </Link>

              <Link
                href="/exitcard"
                className="rounded-2xl bg-blue-100 px-4 py-2 font-semibold text-blue-900 transition hover:bg-blue-200"
              >
                Exitcard
              </Link>
            </>
          )}

          {/* Niet ingelogd */}
          {!user && (
            <Link
              href="/login"
              className="rounded-2xl bg-stone-800 px-4 py-2 font-semibold text-white transition hover:bg-stone-900"
            >
              Inloggen
            </Link>
          )}

          {/* Wel ingelogd */}
          {user && (
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.href = '/login';
              }}
              className="rounded-2xl bg-stone-800 px-4 py-2 font-semibold text-white transition hover:bg-stone-900"
            >
              Uitloggen
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
