'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';

export default function BasisOefeningPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [antwoord, setAntwoord] = useState('');
  const [melding, setMelding] = useState('');

  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [teacherFeedbackDate, setTeacherFeedbackDate] = useState('');
  const [loadingTeacherFeedback, setLoadingTeacherFeedback] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = '/login';
        return;
      }

      await loadExistingSubmission(user.id);
      await loadTeacherFeedback(user.id);
      setLoading(false);
    };

    checkUser();
  }, []);

  async function loadExistingSubmission(currentUserId: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select('antwoorden, uitleg')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'basis_oefening')
      .maybeSingle();

    if (error || !data) return;

    if (data.uitleg) {
      setAntwoord(data.uitleg);
      return;
    }

    if (data.antwoorden) {
      try {
        const parsed = JSON.parse(data.antwoorden);
        setAntwoord(parsed.antwoord || '');
      } catch {
        setAntwoord('');
      }
    }
  }

  async function loadTeacherFeedback(currentUserId: string) {
    setLoadingTeacherFeedback(true);

    const { data, error } = await supabase
      .from('submissions')
      .select('feedback_docent, feedback_updated_at')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'basis_oefening')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      setTeacherFeedback(data.feedback_docent || '');
      setTeacherFeedbackDate(data.feedback_updated_at || '');
    } else {
      setTeacherFeedback('');
      setTeacherFeedbackDate('');
    }

    setLoadingTeacherFeedback(false);
  }

  async function handleOpslaanEnVerder() {
    setMelding('');

    if (!antwoord.trim()) {
      setMelding('Vul eerst je uitleg in.');
      return;
    }

    setSaving(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setSaving(false);
      setMelding('Je bent niet ingelogd. Log opnieuw in.');
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('full_name, naam, niveau')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      setSaving(false);
      setMelding('Er ging iets mis bij het ophalen van je profiel.');
      return;
    }

    const echteNaam = profile?.full_name?.trim() || profile?.naam?.trim() || '';

    const antwoordObject = {
      naam: echteNaam,
      niveau: profile?.niveau ?? 'basis',
      antwoord,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      [
        {
          user_id: user.id,
          opdracht: 'basis_oefening',
          niveau: profile?.niveau ?? 'basis',
          route: '/basis/bom',
          rol: 'leerling',
          antwoorden: JSON.stringify(antwoordObject),
          uitleg: antwoord,
          updated_at: new Date().toISOString(),
        },
      ],
      {
        onConflict: 'user_id,opdracht',
      }
    );

    if (saveError) {
      setSaving(false);
      setMelding('Opslaan mislukt: ' + saveError.message);
      return;
    }

    await loadTeacherFeedback(user.id);
    window.location.href = '/basis/bom';
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
        <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-lg">Controleren of je bent ingelogd...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Basis oefening
          </p>
          <h1 className="mb-4 text-4xl font-bold">Extra oefening oorzaken</h1>
          <p className="text-lg leading-8 text-stone-700">
            Je gaat eerst nog een extra oefening maken voordat je verder gaat
            naar de bom-opdracht.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold">
            Welke oorzaak is het belangrijkst?
          </h2>

          <p className="mb-3 text-stone-700">
            Kies één oorzaak en leg uit waarom jij deze het belangrijkst vindt.
          </p>

          <p className="mb-3 text-sm text-stone-600">
            Hulpzin: <strong>Ik vind ... het belangrijkst omdat ...</strong>
          </p>

          <textarea
            value={antwoord}
            onChange={(e) => setAntwoord(e.target.value)}
            className="min-h-[140px] w-full rounded-2xl border border-stone-300 p-4"
            placeholder="Ik vind ... het belangrijkst omdat ..."
          />

          <button
            onClick={handleOpslaanEnVerder}
            disabled={saving}
            className="mt-6 inline-block rounded-2xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? 'Bezig met opslaan...' : 'Ga naar de bom-opdracht'}
          </button>

          {melding && (
            <div className="mt-4 rounded-2xl bg-stone-100 p-4 text-stone-900">
              {melding}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-blue-900">
            Feedback van je docent
          </h2>

          {loadingTeacherFeedback ? (
            <p className="mt-3 text-stone-700">Feedback laden...</p>
          ) : teacherFeedback ? (
            <div className="mt-3">
              <p className="whitespace-pre-wrap text-stone-800">
                {teacherFeedback}
              </p>

              {teacherFeedbackDate && (
                <p className="mt-2 text-sm text-stone-600">
                  Gegeven op:{' '}
                  {new Date(teacherFeedbackDate).toLocaleString('nl-NL')}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-stone-700">
              Er is nog geen feedback van je docent voor deze opdracht.
            </p>
          )}
        </div>

        <a
          href="/niveau"
          className="inline-block text-sm font-semibold text-amber-700"
        >
          ← Terug naar niveau
        </a>
      </div>
    </main>
  );
}
