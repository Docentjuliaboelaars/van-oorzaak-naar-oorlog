'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

const publicRoutes = ['/login', '/signup', '/register', '/reset'];

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function checkAuth() {
      const isPublicRoute = publicRoutes.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`)
      );

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user && !isPublicRoute) {
        router.replace('/login');
        return;
      }

      if (user && (pathname === '/login' || pathname === '/register')) {
        router.replace('/niveau');
        return;
      }

      if (isMounted) {
        setChecking(false);
      }
    }

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const isPublicRoute = publicRoutes.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`)
      );

      if (!session?.user && !isPublicRoute) {
        router.replace('/login');
      }

      if (session?.user && (pathname === '/login' || pathname === '/register')) {
        router.replace('/niveau');
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [pathname, router]);

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-100 px-6 text-stone-900">
        <div className="rounded-3xl bg-white px-8 py-6 shadow-sm">
          <p className="text-lg font-semibold">Leeromgeving laden...</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}