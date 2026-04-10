'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type FeedbackSubmission = {
  id: string;
  created_at: string;
  opdracht: string | null;
  route: string | null;
  feedback: string | null;
  antwoorden: string | null;
};

type ParsedAntwoorden = {
  naam?: string;
  student1?: string;
  student2?: string;
  student1Naam?: string;
  student2Naam?: string;
  partner?: string;
  partnerName?: string;
};

function parseAntwoorden(antwoorden: string | null): ParsedAntwoorden | null {
  if (!antwoorden) return null;

  try {
    return JSON.parse(antwoorden);
  } catch {
    return null;
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString('nl-NL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getOpdrachtLabel(opdracht: string | null) {
  if (!opdracht) return 'Onbekende opdracht';

  const lower = opdracht.toLowerCase();

  if (lower.includes('nulmeting')) return 'Nulmeting';
  if (lower.includes('samenwerking') && lower.includes('basis')) {
    return 'Samenwerking basis';
  }
  if (lower.includes('samenwerking') && lower.includes('kader')) {
    return 'Samenwerking kader';
  }
  if (lower.includes('exit')) return 'Exit-ticket';
  if (lower.includes('basis')) return 'Basisopdracht';
  if (lower.includes('kader')) return 'Kaderopdracht';

  return opdracht;
}

function getLeerlingNaam(antwoorden: string | null) {
  const parsed = parseAntwoorden(antwoorden);

  return (
    parsed?.naam ||
    parsed?.student1Naam ||
    parsed?.student1 ||
    parsed?.partnerName ||
    parsed?.partner ||
    ''
  );
}

export default function FeedbackPage() {
  const [feedbackItems, setFeedbackItems] = useState<FeedbackSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    loadFeedback();
  }, []);

  async function loadFeedback() {
    setLoading(true);
    setErrorMessage('');

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setErrorMessage('Je bent niet ingelogd.');
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('submissions')
      .select('id, created_at, opdracht, route, feedback, antwoorden')
      .eq('user_id', user.id)
      .not('feedback', 'is', null)
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMessage('Fout bij ophalen van feedback.');
      setLoading(false);
      return;
    }

    const alleenMetTekst = (data || []).filter(
      (item) => item.feedback && item.feedback.trim() !== ''
    );

    setFeedbackItems(alleenMetTekst);
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#f8f5ef] px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mijn feedback</h1>
            <p className="mt-2 text-gray-700">
              Hier zie je de feedback van je docent op jouw opdrachten.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Terug naar home
          </Link>
        </div>

        {loading && (
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-gray-700">Feedback laden...</p>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-2xl bg-red-100 p-4 text-red-700">
            {errorMessage}
          </div>
        )}

        {!loading && !errorMessage && feedbackItems.length === 0 && (
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-gray-800">
              Er is nog geen feedback van je docent.
            </p>
            <p className="mt-2 text-sm text-gray-600">
              Zodra je docent feedback heeft ingevuld, verschijnt die hier.
            </p>
          </div>
        )}

        {!loading && feedbackItems.length > 0 && (
          <div className="space-y-5">
            {feedbackItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5"
              >
                <div className="grid gap-3 md:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Opdracht
                    </p>
                    <p className="mt-1 text-sm text-gray-900">
                      {getOpdrachtLabel(item.opdracht)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Route
                    </p>
                    <p className="mt-1 text-sm text-gray-900">
                      {item.route || '-'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Datum
                    </p>
                    <p className="mt-1 text-sm text-gray-900">
                      {formatDate(item.created_at)}
                    </p>
                  </div>
                </div>

                {getLeerlingNaam(item.antwoorden) && (
                  <div className="mt-4 rounded-xl bg-gray-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Leerling
                    </p>
                    <p className="mt-1 text-sm text-gray-900">
                      {getLeerlingNaam(item.antwoorden)}
                    </p>
                  </div>
                )}

                <div className="mt-4 rounded-xl bg-blue-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                    Feedback van de docent
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-gray-900">
                    {item.feedback}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
