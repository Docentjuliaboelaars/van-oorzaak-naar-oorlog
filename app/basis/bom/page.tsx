'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import ProgressBar from '../../components/ProgressBar';

const allCauses = [
  'Verdrag van Versailles',
  'Economische crisis',
  'Hitler aan de macht',
  'Volkenbond',
  'Democratie in Duitsland',
];

const correctCauses = [
  'Verdrag van Versailles',
  'Economische crisis',
  'Hitler aan de macht',
];

export default function BasisTankopdrachtPage() {
  const [droppedItems, setDroppedItems] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [showFlame, setShowFlame] = useState(false);
  const [showSmoke, setShowSmoke] = useState(false);
  const [showBoom, setShowBoom] = useState(false);
  const [shakeTank, setShakeTank] = useState(false);
  const [isDropActive, setIsDropActive] = useState(false);
  const [isCorrectAnswer, setIsCorrectAnswer] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [uitleg, setUitleg] = useState('');

  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [teacherFeedbackDate, setTeacherFeedbackDate] = useState('');
  const [loadingTeacherFeedback, setLoadingTeacherFeedback] = useState(true);

  const [userId, setUserId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(2);

  useEffect(() => {
    loadPageData();
  }, []);

  async function loadPageData() {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      setLoadingTeacherFeedback(false);
      return;
    }

    setUserId(user.id);

    await loadRouteProgress(user.id);
    await markStep2IfNeeded(user.id);
    await loadTeacherFeedback(user.id);
  }

  async function loadTeacherFeedback(currentUserId: string) {
    setLoadingTeacherFeedback(true);

    const { data, error } = await supabase
      .from('submissions')
      .select('feedback_docent, feedback_updated_at')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'basis_bom')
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

  async function loadRouteProgress(currentUserId: string) {
    const { data, error } = await supabase
      .from('student_progress')
      .select('*')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'leerlijn_basis')
      .eq('route', 'basis')
      .maybeSingle();

    if (error) {
      console.error('Fout bij laden voortgang:', error.message);
      return;
    }

    if (data?.current_step) {
      setCurrentStep(data.current_step);
    } else {
      setCurrentStep(2);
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
        opdracht: 'leerlijn_basis',
        route: 'basis',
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

  async function markStep2IfNeeded(currentUserId?: string) {
    const id = currentUserId ?? userId;
    if (!id) return;
    await saveRouteProgress(id, 2, false);
  }

  const availableItems = useMemo(
    () => allCauses.filter((item) => !droppedItems.includes(item)),
    [droppedItems]
  );

  function handleDragStart(
    e: React.DragEvent<HTMLButtonElement>,
    item: string
  ) {
    e.dataTransfer.setData('text/plain', item);
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDropActive(false);

    const item = e.dataTransfer.getData('text/plain');
    if (!item) return;
    if (droppedItems.includes(item)) return;
    if (droppedItems.length >= 3) return;

    setDroppedItems((prev) => [...prev, item]);
    setFeedback('');
    setShowFlame(false);
    setShowSmoke(false);
    setShowBoom(false);
    setIsCorrectAnswer(false);

    await markStep2IfNeeded();
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  function handleDragEnter(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDropActive(true);
  }

  function handleDragLeave() {
    setIsDropActive(false);
  }

  async function removeDroppedItem(item: string) {
    setDroppedItems((prev) => prev.filter((i) => i !== item));
    setFeedback('');
    setShowFlame(false);
    setShowSmoke(false);
    setShowBoom(false);
    setIsCorrectAnswer(false);

    await markStep2IfNeeded();
  }

  async function saveSubmission(isCorrect: boolean) {
    setIsSaving(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setIsSaving(false);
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
      setIsSaving(false);
      alert('Er ging iets mis bij het ophalen van je profiel.');
      return;
    }

    const echteNaam = profile?.full_name?.trim() || profile?.naam?.trim() || '';

    const antwoordObject = {
      naam: echteNaam,
      niveau: profile?.niveau ?? 'basis',
      gekozenOorzaken: droppedItems,
      aantalGekozen: droppedItems.length,
      uitleg,
      goed: isCorrect,
    };

    const { error: saveError } = await supabase.from('submissions').upsert(
      {
        user_id: user.id,
        opdracht: 'basis_bom',
        niveau: profile?.niveau ?? 'basis',
        route: isCorrect ? '/samenwerking-basis' : '/basis/bom',
        rol: 'leerling',
        antwoorden: JSON.stringify(antwoordObject),
        uitleg: uitleg,
        score: isCorrect ? 1 : 0,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,opdracht',
      }
    );

    if (saveError) {
      setIsSaving(false);
      alert('Opslaan mislukt: ' + saveError.message);
      return;
    }

    if (isCorrect) {
      await saveRouteProgress(user.id, 3, false);
    } else {
      await saveRouteProgress(user.id, 2, false);
    }

    await loadTeacherFeedback(user.id);
    setIsSaving(false);
  }

  async function checkAnswer() {
    if (droppedItems.length !== 3) {
      setFeedback('Sleep eerst precies 3 oorzaken op de loop van de tank.');
      setShowFlame(false);
      setShowSmoke(false);
      setShowBoom(false);
      setIsCorrectAnswer(false);
      return;
    }

    if (uitleg.trim().length < 15) {
      setFeedback(
        'Leg ook uit waarom deze oorzaken bij elkaar passen en samen hebben geleid tot de Tweede Wereldoorlog.'
      );
      setShowFlame(false);
      setShowSmoke(false);
      setShowBoom(false);
      setIsCorrectAnswer(false);
      return;
    }

    const isCorrect = correctCauses.every((cause) =>
      droppedItems.includes(cause)
    );

    if (isCorrect) {
      setFeedback(
        'Goed gedaan! Dit zijn de juiste oorzaken van het uitbreken van de Tweede Wereldoorlog.'
      );
      setShowFlame(true);
      setShowSmoke(true);
      setShowBoom(true);
      setShakeTank(true);
      setIsCorrectAnswer(true);

      setTimeout(() => {
        setShakeTank(false);
      }, 500);
    } else {
      setFeedback(
        'Nog niet goed. Denk aan de belangrijkste oorzaken van het uitbreken van de Tweede Wereldoorlog.'
      );
      setShowFlame(false);
      setShowSmoke(false);
      setShowBoom(false);
      setIsCorrectAnswer(false);
    }

    await saveSubmission(isCorrect);
  }

  async function resetAnswer() {
    setDroppedItems([]);
    setUitleg('');
    setFeedback('');
    setShowFlame(false);
    setShowSmoke(false);
    setShowBoom(false);
    setShakeTank(false);
    setIsDropActive(false);
    setIsCorrectAnswer(false);

    await markStep2IfNeeded();
  }

  return (
    <main className="min-h-screen bg-stone-100 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-white p-6 shadow-sm md:p-10">
        <ProgressBar currentStep={currentStep} />

        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">
            Tankopdracht basis
          </p>
          <h1 className="mt-3 text-3xl font-bold text-stone-900 md:text-4xl">
            Sleep 3 oorzaken naar de loop van de tank
          </h1>
          <p className="mt-4 text-lg text-stone-700">
            Kies alleen oorzaken die passen bij het uitbreken van de Tweede
            Wereldoorlog.
          </p>

          <p className="mt-4 rounded-xl bg-stone-100 px-4 py-3 text-sm font-medium text-stone-700">
            Je werkt nu aan stap 2: Oefenen
          </p>
        </div>

        <section className="mx-auto mt-10 max-w-5xl">
          <div className="flex flex-wrap justify-center gap-4">
            {availableItems.map((item) => (
              <button
                key={item}
                draggable
                onDragStart={(e) => handleDragStart(e, item)}
                className="rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-5 py-4 text-lg font-semibold text-stone-900 shadow-sm transition hover:scale-[1.02] hover:shadow-md"
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-14 max-w-5xl">
          <div
            className={`relative mx-auto h-[380px] w-full max-w-[920px] ${
              shakeTank ? 'animate-[tankshake_0.45s_ease-in-out]' : ''
            }`}
          >
            <div className="absolute bottom-0 left-1/2 h-16 w-[430px] -translate-x-1/2 rounded-full bg-stone-300 blur-md" />

            {showSmoke && (
              <div className="pointer-events-none absolute bottom-[188px] left-[150px] z-20">
                <div className="smoke smoke-1" />
                <div className="smoke smoke-2" />
                <div className="smoke smoke-3" />
              </div>
            )}

            <div className="absolute bottom-0 left-1/2 h-24 w-[470px] -translate-x-1/2 rounded-[3rem] border-4 border-stone-800 bg-stone-800 shadow-lg">
              <div className="absolute inset-x-6 top-1/2 h-10 -translate-y-1/2 rounded-full bg-stone-700" />
              <div className="absolute inset-x-10 top-1/2 h-4 -translate-y-1/2 overflow-hidden rounded-full bg-stone-500">
                <div className="tank-tread-stripes h-full w-full" />
              </div>

              <div className="absolute left-8 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full border-4 border-stone-300 bg-stone-600" />
              <div className="absolute left-28 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full border-4 border-stone-300 bg-stone-600" />
              <div className="absolute right-28 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full border-4 border-stone-300 bg-stone-600" />
              <div className="absolute right-8 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full border-4 border-stone-300 bg-stone-600" />
            </div>

            <div className="absolute bottom-16 left-1/2 h-28 w-[520px] -translate-x-1/2 rounded-[2.5rem] border-4 border-green-950 bg-green-700 shadow-xl" />

            <div className="absolute bottom-32 left-[250px] h-28 w-44 rounded-[2rem] border-4 border-green-950 bg-green-700 shadow-lg" />

            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              className={`absolute bottom-[144px] left-[380px] z-10 flex h-12 w-[290px] items-center justify-center rounded-full border-4 border-green-950 bg-green-700 shadow-lg transition ${
                isDropActive ? 'ring-4 ring-amber-300' : ''
              }`}
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-green-800/30 to-green-600/20" />

              {droppedItems.length === 0 ? (
                <p className="relative z-10 px-4 text-sm font-semibold text-green-100 md:text-base">
                  Sleep de oorzaken op de tankloop
                </p>
              ) : (
                <div className="relative z-10 flex max-w-full flex-wrap justify-center gap-2 px-3">
                  {droppedItems.map((item) => (
                    <button
                      key={item}
                      onClick={() => removeDroppedItem(item)}
                      className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-stone-900 shadow md:text-sm"
                    >
                      {item} ×
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="absolute bottom-[149px] right-[100px] h-3 w-8 rounded-r-full bg-stone-900" />
            <div className="absolute bottom-[154px] left-[215px] h-7 w-9 rounded-l-lg rounded-r-sm bg-stone-900" />

            {showFlame && (
              <div className="pointer-events-none absolute bottom-[123px] right-[-10px] z-30">
                <div className="flame-wrap">
                  <div className="flame-core" />
                  <div className="flame-middle" />
                  <div className="flame-outer" />
                </div>
              </div>
            )}

            {showBoom && (
              <div className="pointer-events-none absolute bottom-[212px] right-[-18px] z-40 rotate-6">
                <div className="boom-text">BOEM!</div>
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-4xl">
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6">
            <h2 className="text-xl font-bold text-stone-900">
              Leg je antwoord uit
            </h2>

            <label className="mt-4 block text-base font-semibold text-stone-800">
              Waarom passen deze oorzaken bij elkaar? Leg uit hoe ze samen
              hebben geleid tot de Tweede Wereldoorlog.
            </label>

            <textarea
              value={uitleg}
              onChange={(e) => setUitleg(e.target.value)}
              rows={5}
              className="mt-3 w-full rounded-2xl border border-stone-300 px-4 py-3 text-base text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none"
              placeholder="Schrijf hier je uitleg..."
            />

            <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-left">
              <p className="font-semibold text-amber-800">Hulpzinnen:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-stone-700">
                <li>Deze oorzaken passen bij elkaar, omdat ...</li>
                <li>Eerst gebeurde ...</li>
                <li>Daardoor ...</li>
                <li>Dat zorgde ervoor dat ...</li>
                <li>Samen leidden deze oorzaken tot ...</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-8 max-w-4xl">
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={checkAnswer}
              disabled={isSaving}
              className="rounded-2xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving ? 'Bezig met opslaan...' : 'Controleer'}
            </button>

            <button
              onClick={resetAnswer}
              className="rounded-2xl bg-stone-200 px-8 py-4 text-lg font-semibold text-stone-800 transition hover:bg-stone-300"
            >
              Opnieuw
            </button>
          </div>

          {feedback && (
            <div
              className={`mt-6 rounded-2xl px-6 py-4 text-center text-lg font-medium ${
                showFlame
                  ? 'bg-green-100 text-green-800'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {feedback}
            </div>
          )}

          {isCorrectAnswer && (
            <div className="mt-8 flex justify-center">
              <Link
                href="/samenwerking-basis"
                className="rounded-2xl bg-amber-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-amber-700"
              >
                Ga naar de samenwerkingsopdracht →
              </Link>
            </div>
          )}
        </section>

        <section className="mx-auto mt-10 max-w-4xl">
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
            <h2 className="text-xl font-bold text-slate-800">
              Feedback van je docent
            </h2>

            {loadingTeacherFeedback ? (
              <p className="mt-3 text-slate-600">Feedback laden...</p>
            ) : teacherFeedback ? (
              <div className="mt-3">
                <p className="whitespace-pre-wrap text-slate-700">
                  {teacherFeedback}
                </p>

                {teacherFeedbackDate && (
                  <p className="mt-2 text-sm text-slate-500">
                    Gegeven op:{' '}
                    {new Date(teacherFeedbackDate).toLocaleString('nl-NL')}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-3 text-slate-600">
                Er is nog geen feedback van je docent voor deze opdracht.
              </p>
            )}
          </div>
        </section>
      </div>

      <style jsx>{`
        .tank-tread-stripes {
          background-image: repeating-linear-gradient(
            90deg,
            #6b7280 0px,
            #6b7280 18px,
            #9ca3af 18px,
            #9ca3af 28px
          );
          animation: treadmove 1.2s linear infinite;
        }

        .flame-wrap {
          position: relative;
          width: 180px;
          height: 90px;
          animation: flameblast 0.6s ease-out forwards;
          transform-origin: left center;
        }

        .flame-core,
        .flame-middle,
        .flame-outer {
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          clip-path: polygon(
            0 50%,
            22% 15%,
            45% 30%,
            70% 0,
            100% 50%,
            70% 100%,
            45% 70%,
            22% 85%
          );
          border-radius: 9999px;
        }

        .flame-outer {
          width: 180px;
          height: 90px;
          background: #f97316;
          filter: blur(1px);
        }

        .flame-middle {
          left: 16px;
          width: 130px;
          height: 64px;
          background: #fb923c;
        }

        .flame-core {
          left: 28px;
          width: 84px;
          height: 42px;
          background: #fde047;
        }

        .smoke {
          position: absolute;
          border-radius: 9999px;
          background: rgba(120, 120, 120, 0.45);
          filter: blur(2px);
          animation: smokefloat 2.4s ease-out infinite;
        }

        .smoke-1 {
          width: 34px;
          height: 34px;
          left: 0;
          bottom: 0;
          animation-delay: 0s;
        }

        .smoke-2 {
          width: 46px;
          height: 46px;
          left: 20px;
          bottom: 14px;
          animation-delay: 0.3s;
        }

        .smoke-3 {
          width: 58px;
          height: 58px;
          left: 45px;
          bottom: 26px;
          animation-delay: 0.6s;
        }

        .boom-text {
          font-size: 2rem;
          font-weight: 900;
          color: #facc15;
          text-shadow:
            2px 2px 0 #7c2d12,
            -2px -2px 0 #7c2d12,
            3px 3px 12px rgba(0, 0, 0, 0.25);
          animation: boompop 0.45s ease-out;
        }

        @keyframes treadmove {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-28px);
          }
        }

        @keyframes flameblast {
          0% {
            transform: translateY(-50%) scaleX(0.3);
            opacity: 0;
          }
          20% {
            transform: translateY(-50%) scaleX(1);
            opacity: 1;
          }
          100% {
            transform: translateY(-50%) scaleX(1.08);
            opacity: 1;
          }
        }

        @keyframes tankshake {
          0% {
            transform: translateX(0);
          }
          20% {
            transform: translateX(-4px);
          }
          40% {
            transform: translateX(5px);
          }
          60% {
            transform: translateX(-3px);
          }
          80% {
            transform: translateX(3px);
          }
          100% {
            transform: translateX(0);
          }
        }

        @keyframes smokefloat {
          0% {
            transform: translate(0, 0) scale(0.7);
            opacity: 0.35;
          }
          50% {
            opacity: 0.5;
          }
          100% {
            transform: translate(-24px, -70px) scale(1.35);
            opacity: 0;
          }
        }

        @keyframes boompop {
          0% {
            transform: scale(0.4) rotate(-8deg);
            opacity: 0;
          }
          70% {
            transform: scale(1.1) rotate(4deg);
            opacity: 1;
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }
      `}</style>
    </main>
  );
}