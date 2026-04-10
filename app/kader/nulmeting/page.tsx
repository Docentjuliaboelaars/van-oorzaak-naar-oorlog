'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';
import ProgressBar from '../../components/ProgressBar';

type SavedAnswerObject = {
  vraag1?: string;
  vraag2?: string;
  vraag3?: string;
};

export default function KaderNulmetingPage() {
  const [vraag1, setVraag1] = useState('');
  const [vraag2, setVraag2] = useState('');
  const [vraag3, setVraag3] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [volgendeRoute, setVolgendeRoute] = useState('');
  const [saving, setSaving] = useState(false);

  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [loadingTeacherFeedback, setLoadingTeacherFeedback] = useState(true);

  const [loadingPage, setLoadingPage] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    loadPageData();
  }, []);

  async function loadPageData() {
    setLoadingPage(true);

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      setLoadingPage(false);
      setLoadingTeacherFeedback(false);
      return;
    }

    setUserId(user.id);

    await loadRouteProgress(user.id);
    await loadTeacherFeedback(user.id);
    await loadExistingSubmission(user.id);

    setLoadingPage(false);
  }

  async function loadTeacherFeedback(currentUserId: string) {
    setLoadingTeacherFeedback(true);

    const { data, error } = await supabase
      .from('submissions')
      .select('feedback_docent')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'nulmeting_kader')
      .maybeSingle();

    if (!error && data?.feedback_docent) {
      setTeacherFeedback(data.feedback_docent);
    } else {
      setTeacherFeedback('');
    }

    setLoadingTeacherFeedback(false);
  }

  async function loadRouteProgress(currentUserId: string) {
    const { data, error } = await supabase
      .from('student_progress')
      .select('*')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'leerlijn_kader')
      .eq('route', 'kader')
      .maybeSingle();

    if (error) {
      console.error('Fout bij laden voortgang:', error.message);
      return;
    }

    if (data?.current_step) {
      setCurrentStep(data.current_step);
    } else {
      setCurrentStep(1);
    }
  }

  async function saveRouteProgress(
    currentUserId: string,
    step: number,
    completed = false
  ) {
    const veiligeStap = Math.max(currentStep, step);

    const { error } = await supabase.from('student_progress').upsert(
      {
        user_id: currentUserId,
        opdracht: 'leerlijn_kader',
        route: 'kader',
        current_step: veiligeStap,
        completed,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,opdracht,route',
      }
    );

    if (error) {
      console.error('Fout bij opslaan voortgang:', error.message);
      return;
    }

    setCurrentStep(veiligeStap);
  }

  async function markStep1IfNeeded() {
    if (!userId) return;
    await saveRouteProgress(userId, 1, false);
  }

  async function loadExistingSubmission(currentUserId: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'nulmeting_kader')
      .maybeSingle();

    if (error || !data) return;

    let parsed: SavedAnswerObject = {};

    if (data.antwoorden) {
      try {
        parsed = JSON.parse(data.antwoorden);
      } catch {
        parsed = {};
      }
    }

    setVraag1(parsed?.vraag1 ?? '');
    setVraag2(parsed?.vraag2 ?? '');
    setVraag3(parsed?.vraag3 ?? '');

    if (data.score !== null && data.score !== undefined) {
      const parsedScore = Number(data.score);

      if (!Number.isNaN(parsedScore)) {
        setScore(parsedScore);

        if (parsedScore >= 2) {
          setFeedback(
            `Goed gedaan! Je hebt ${parsedScore} van de 3 vragen goed. Je mag door naar de kader-opdracht.`
          );
          setVolgendeRoute('/kader/bom');
        } else {
          setFeedback(
            `Je hebt ${parsedScore} van de 3 vragen goed. Maak eerst de extra oefening. Daarna ga je verder met de kader-opdracht.`
          );
          setVolgendeRoute('/kader/oefening');
        }
      }
    }
  }

  async function handleVraag1Change(value: string) {
    setVraag1(value);
    await markStep1IfNeeded();
  }

  async function handleVraag2Change(value: string) {
    setVraag2(value);
    await markStep1IfNeeded();
  }

  async function handleVraag3Change(value: string) {
    setVraag3(value);
    await markStep1IfNeeded();
  }

  async function controleerNulmeting() {
    if (!vraag1 || !vraag2 || !vraag3) {
      setFeedback('Beantwoord eerst alle vragen.');
      setScore(null);
      setVolgendeRoute('');
      return;
    }

    setSaving(true);

    let punten = 0;

    if (vraag1 === 'verdrag van versailles') punten++;
    if (vraag2 === 'economische crisis') punten++;
    if (vraag3 === 'appeasement') punten++;

    setScore(punten);

    let nieuweFeedback = '';
    let nieuweRoute = '';

    if (punten >= 2) {
      nieuweFeedback = `Goed gedaan! Je hebt ${punten} van de 3 vragen goed. Je mag door naar de kader-opdracht.`;
      nieuweRoute = '/kader/bom';
    } else {
      nieuweFeedback = `Je hebt ${punten} van de 3 vragen goed. Maak eerst de extra oefening. Daarna ga je verder met de kader-opdracht.`;
      nieuweRoute = '/kader/oefening';
    }

    setFeedback(nieuweFeedback);
    setVolgendeRoute(nieuweRoute);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setSaving(false);
      alert('Je bent niet ingelogd. Log opnieuw in.');
      window.location.href = '/login';
      return;
    }

    const user = session.user;
    setUserId(user.id);

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('full_name, naam, niveau')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      setSaving(false);
      alert('Er ging iets mis bij het ophalen van je profiel.');
      return;
    }

    const echteNaam = profile?.full_name?.trim() || profile?.naam?.trim() || '';

    const antwoordObject = {
      naam: echteNaam,
      niveau: profile?.niveau ?? 'kader',
      vraag1,
      vraag2,
      vraag3,
      score: punten,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'nulmeting_kader',
        niveau: profile?.niveau ?? 'kader',
        route: nieuweRoute,
        rol: 'leerling',
        antwoorden: JSON.stringify(antwoordObject),
        uitleg: null,
        score: punten,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,opdracht',
      }
    );

    if (saveError) {
      setSaving(false);
      alert('Opslaan mislukt: ' + saveError.message);
      return;
    }

    await saveRouteProgress(user.id, 2, false);
    await loadTeacherFeedback(user.id);
    setSaving(false);
  }

  if (loadingPage) {
    return (
      <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-lg text-stone-700">Voortgang laden...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl">
        <ProgressBar currentStep={currentStep} />

        <div className="mb-8 rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
            Kader · Nulmeting
          </p>
          <h1 className="mb-4 text-4xl font-bold">Wat weet jij al?</h1>
          <p className="text-lg leading-8 text-stone-700">
            Maak eerst deze nulmeting. Zo kijken we wat jij al weet over de
            oorzaken van de Tweede Wereldoorlog.
          </p>

          <p className="mt-4 rounded-xl bg-stone-100 px-4 py-3 text-sm font-medium text-stone-700">
            Je werkt nu aan stap 1: Nulmeting
          </p>
        </div>

        <div className="mb-6 rounded-3xl border-l-8 border-blue-600 bg-blue-50 p-6 shadow-sm">
          <h2 className="mb-2 text-2xl font-bold text-blue-900">Leerdoel</h2>
          <p className="leading-7 text-stone-800">
            Ik kan laten zien wat ik al weet over oorzaken van de Tweede
            Wereldoorlog en de aanloop naar de oorlog.
          </p>
        </div>

        <div className="mb-8 rounded-3xl border-l-8 border-green-600 bg-green-50 p-6 shadow-sm">
          <h2 className="mb-2 text-2xl font-bold text-green-900">
            Wat moet je doen?
          </h2>
          <p className="leading-7 text-stone-800">
            Beantwoord alle drie de vragen. Klik daarna op
            <strong> Controleer mijn antwoorden</strong>. De website zegt dan
            waar jij verdergaat.
          </p>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Vraag 1</h2>
            <p className="mb-4 text-stone-700">
              Welke afspraak na de Eerste Wereldoorlog zorgde voor veel onvrede
              in Duitsland?
            </p>

            <div className="space-y-3">
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag1"
                  value="verdrag van versailles"
                  checked={vraag1 === 'verdrag van versailles'}
                  onChange={(e) => handleVraag1Change(e.target.value)}
                  className="mr-3"
                />
                Het Verdrag van Versailles
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag1"
                  value="atoombom op hiroshima"
                  checked={vraag1 === 'atoombom op hiroshima'}
                  onChange={(e) => handleVraag1Change(e.target.value)}
                  className="mr-3"
                />
                De atoombom op Hiroshima
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag1"
                  value="bevrijding van nederland"
                  checked={vraag1 === 'bevrijding van nederland'}
                  onChange={(e) => handleVraag1Change(e.target.value)}
                  className="mr-3"
                />
                De bevrijding van Nederland
              </label>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Vraag 2</h2>
            <p className="mb-4 text-stone-700">
              Welke ontwikkeling zorgde in de jaren dertig voor veel armoede en
              werkloosheid?
            </p>

            <div className="space-y-3">
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag2"
                  value="economische crisis"
                  checked={vraag2 === 'economische crisis'}
                  onChange={(e) => handleVraag2Change(e.target.value)}
                  className="mr-3"
                />
                De economische crisis
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag2"
                  value="dekolonisatie"
                  checked={vraag2 === 'dekolonisatie'}
                  onChange={(e) => handleVraag2Change(e.target.value)}
                  className="mr-3"
                />
                Dekolonisatie
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag2"
                  value="industriele revolutie"
                  checked={vraag2 === 'industriele revolutie'}
                  onChange={(e) => handleVraag2Change(e.target.value)}
                  className="mr-3"
                />
                De Industriële Revolutie
              </label>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Vraag 3</h2>
            <p className="mb-4 text-stone-700">
              Welk begrip past bij het toegeven aan Hitler om oorlog te
              voorkomen?
            </p>

            <div className="space-y-3">
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag3"
                  value="appeasement"
                  checked={vraag3 === 'appeasement'}
                  onChange={(e) => handleVraag3Change(e.target.value)}
                  className="mr-3"
                />
                Appeasement
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag3"
                  value="bezetting"
                  checked={vraag3 === 'bezetting'}
                  onChange={(e) => handleVraag3Change(e.target.value)}
                  className="mr-3"
                />
                Bezetting
              </label>

              <label className="block rounded-2xl border border-stone-200 p-4">
                <input
                  type="radio"
                  name="vraag3"
                  value="marshallplan"
                  checked={vraag3 === 'marshallplan'}
                  onChange={(e) => handleVraag3Change(e.target.value)}
                  className="mr-3"
                />
                Marshallplan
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
              disabled={saving}
              className="rounded-2xl bg-amber-700 px-5 py-3 font-semibold text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Bezig met opslaan...' : 'Controleer mijn antwoorden'}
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

          <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-blue-900">
              Feedback van je docent
            </h2>

            {loadingTeacherFeedback ? (
              <p className="mt-3 text-stone-700">Feedback laden...</p>
            ) : teacherFeedback ? (
              <p className="mt-3 whitespace-pre-wrap text-stone-800">
                {teacherFeedback}
              </p>
            ) : (
              <p className="mt-3 text-stone-700">
                Er is nog geen feedback van je docent voor deze opdracht.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
