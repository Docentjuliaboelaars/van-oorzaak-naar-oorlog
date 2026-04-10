'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import ProgressBar from '../components/ProgressBar';

type StudentProgress = {
  id?: string;
  user_id: string;
  opdracht: string;
  route: string | null;
  current_step: number;
  completed: boolean;
  updated_at?: string;
};

export default function SamenwerkingKaderPage() {
  const [status, setStatus] = useState('Koppelen...');
  const [role, setRole] = useState<'A' | 'B' | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [isPaired, setIsPaired] = useState(false);
  const [partnerName, setPartnerName] = useState('');

  const [answers, setAnswers] = useState(['', '', '']);
  const [explanation, setExplanation] = useState('');
  const [feedback, setFeedback] = useState('');
  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [showFlame, setShowFlame] = useState(false);
  const [showSmoke, setShowSmoke] = useState(false);
  const [showBoom, setShowBoom] = useState(false);
  const [shakeTank, setShakeTank] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [loadingProgress, setLoadingProgress] = useState(true);
  const [currentStep, setCurrentStep] = useState(3);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    joinRoom();
  }, []);

  useEffect(() => {
    if (!roomId || isPaired) return;

    const interval = setInterval(() => {
      checkRoomStatus(roomId);
    }, 3000);

    return () => clearInterval(interval);
  }, [roomId, isPaired]);

  async function getProfileName(currentUserId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('full_name, naam')
      .eq('id', currentUserId)
      .maybeSingle();

    return data?.full_name?.trim() || data?.naam?.trim() || '';
  }

  async function getProfile(currentUserId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('full_name, naam, niveau')
      .eq('id', currentUserId)
      .maybeSingle();

    return {
      naam: data?.full_name?.trim() || data?.naam?.trim() || '',
      niveau: data?.niveau ?? 'kader',
    };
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
      return null;
    }

    return data as StudentProgress | null;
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
    } else {
      setCurrentStep(veiligeStap);
    }
  }

  async function markStep3IfNeeded(currentUserId?: string) {
    const id = currentUserId ?? userId;
    if (!id) return;
    await saveRouteProgress(id, 3, false);
  }

  async function loadExistingSubmission(currentUserId: string) {
    const { data } = await supabase
      .from('submissions')
      .select('*')
      .eq('user_id', currentUserId)
      .eq('opdracht', 'samenwerking_kader')
      .maybeSingle();

    if (!data) return;

    if (data.antwoorden) {
      try {
        const parsed = JSON.parse(data.antwoorden);
        if (Array.isArray(parsed?.oorzaken)) {
          setAnswers(parsed.oorzaken);
        }
        if (parsed?.partnerName || parsed?.partner) {
          const naam = parsed.partnerName || parsed.partner;
          setPartnerName(naam);
          setIsPaired(true);
          setStatus(
            `Yes, je bent gekoppeld aan: ${naam}. Ga naast ${naam} zitten.`
          );
        }
        if (parsed?.rol) {
          setRole(parsed.rol);
        }
        if (parsed?.roomId) {
          setRoomId(parsed.roomId);
        }
      } catch {}
    }

    if (data.uitleg) {
      setExplanation(data.uitleg);
    }

    if (data.feedback) {
      setTeacherFeedback(data.feedback);
    } else {
      setTeacherFeedback('');
    }

    if (data.antwoorden || data.uitleg) {
      setSaved(true);
      setIsComplete(true);
      setShowFlame(true);
      setShowSmoke(true);
      setShowBoom(true);
    }
  }

  async function checkRoomStatus(currentRoomId: string) {
    const { data: room, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('id', currentRoomId)
      .maybeSingle();

    if (error || !room) return;

    if (room.user1 && room.user2) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const partnerId = room.user1 === user.id ? room.user2 : room.user1;
      const naam = partnerId ? await getProfileName(partnerId) : '';

      setPartnerName(naam);
      setIsPaired(true);
      setStatus(
        naam
          ? `Yes, je bent gekoppeld aan: ${naam}. Ga naast ${naam} zitten.`
          : 'Yes, je bent gekoppeld.'
      );

      await markStep3IfNeeded(user.id);
    }
  }

  async function joinRoom() {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setStatus('Je bent niet ingelogd.');
      setLoadingProgress(false);
      return;
    }

    setUserId(user.id);

    const progress = await loadRouteProgress(user.id);
    if (progress?.current_step) {
      setCurrentStep(progress.current_step);
    } else {
      setCurrentStep(3);
    }

    await loadExistingSubmission(user.id);
    await markStep3IfNeeded(user.id);

    const { data: myRoom } = await supabase
      .from('rooms')
      .select('*')
      .eq('route', 'kader')
      .or(`user1.eq.${user.id},user2.eq.${user.id}`)
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (myRoom) {
      setRoomId(myRoom.id);

      if (myRoom.user1 === user.id) {
        setRole('A');
      } else if (myRoom.user2 === user.id) {
        setRole('B');
      }

      if (myRoom.user1 && myRoom.user2) {
        const partnerId = myRoom.user1 === user.id ? myRoom.user2 : myRoom.user1;
        const naam = partnerId ? await getProfileName(partnerId) : '';

        setPartnerName(naam);
        setIsPaired(true);
        setStatus(
          naam
            ? `Yes, je bent gekoppeld aan: ${naam}. Ga naast ${naam} zitten.`
            : 'Yes, je bent gekoppeld.'
        );
      } else {
        setIsPaired(false);
        setStatus(
          'Je wacht op een andere kaderleerling. Zodra iemand koppelt, zie je hier met wie je samenwerkt.'
        );
      }

      setLoadingProgress(false);
      return;
    }

    const { data: openRooms, error: roomSearchError } = await supabase
      .from('rooms')
      .select('*')
      .eq('route', 'kader')
      .is('user2', null)
      .neq('user1', user.id)
      .order('id', { ascending: true })
      .limit(1);

    if (roomSearchError) {
      setStatus('Er ging iets mis bij het koppelen.');
      setLoadingProgress(false);
      return;
    }

    if (openRooms && openRooms.length > 0) {
      const room = openRooms[0];

      const { error: updateError } = await supabase
        .from('rooms')
        .update({ user2: user.id })
        .eq('id', room.id)
        .is('user2', null);

      if (updateError) {
        setStatus('Er ging iets mis bij het koppelen.');
        setLoadingProgress(false);
        return;
      }

      const naam = room.user1 ? await getProfileName(room.user1) : '';

      setRoomId(room.id);
      setRole('B');
      setIsPaired(true);
      setPartnerName(naam);
      setStatus(
        naam
          ? `Yes, je bent gekoppeld aan: ${naam}. Ga naast ${naam} zitten.`
          : 'Yes, je bent gekoppeld.'
      );

      await markStep3IfNeeded(user.id);
    } else {
      const { data: insertedRoom, error: insertError } = await supabase
        .from('rooms')
        .insert({
          route: 'kader',
          user1: user.id,
        })
        .select()
        .single();

      if (insertError || !insertedRoom) {
        setStatus('Er ging iets mis bij het koppelen.');
        setLoadingProgress(false);
        return;
      }

      setRoomId(insertedRoom.id);
      setRole('A');
      setIsPaired(false);
      setStatus(
        'Je wacht op een andere kaderleerling. Zodra iemand koppelt, zie je hier met wie je samenwerkt.'
      );

      await markStep3IfNeeded(user.id);
    }

    setLoadingProgress(false);
  }

  function resetVisualFeedback() {
    setFeedback('');
    setShowFlame(false);
    setShowSmoke(false);
    setShowBoom(false);
    setIsComplete(false);
    setSaved(false);
  }

  async function handleAnswerChange(index: number, value: string) {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
    resetVisualFeedback();
    await markStep3IfNeeded();
  }

  async function handleExplanationChange(value: string) {
    setExplanation(value);
    resetVisualFeedback();
    await markStep3IfNeeded();
  }

  async function checkAnswers() {
    const allAnswersFilled = answers.every((answer) => answer.trim() !== '');
    const explanationFilled = explanation.trim() !== '';

    if (!allAnswersFilled) {
      setFeedback(
        'Vul eerst 3 belangrijke oorzaken in die volgens jullie goed bij de tekst passen.'
      );
      setShowFlame(false);
      setShowSmoke(false);
      setShowBoom(false);
      setIsComplete(false);
      return;
    }

    if (!explanationFilled) {
      setFeedback(
        'Leg ook uit hoe deze oorzaken elkaar beïnvloeden en samen tot oorlog hebben geleid.'
      );
      setShowFlame(false);
      setShowSmoke(false);
      setShowBoom(false);
      setIsComplete(false);
      return;
    }

    setFeedback('Goed gedaan! Jullie hebben de opdracht ingevuld.');
    setShowFlame(true);
    setShowSmoke(true);
    setShowBoom(true);
    setShakeTank(true);
    setIsComplete(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await saveRouteProgress(user.id, 3, false);
    }

    setTimeout(() => {
      setShakeTank(false);
    }, 500);
  }

  async function saveSubmission() {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setFeedback('Opslaan lukt niet, omdat je niet bent ingelogd.');
      return;
    }

    setIsSaving(true);

    const profile = await getProfile(user.id);

    const antwoordenObject = {
      naam: profile.naam,
      niveau: profile.niveau,
      student1: profile.naam,
      student2: partnerName || '',
      partner: partnerName || '',
      partnerName: partnerName || '',
      oorzaken: answers,
      rol: role,
      roomId: roomId,
      route: 'kader',
      opdracht: 'samenwerking_kader',
      samengewerktMet: partnerName || '',
      gezamenlijkeUitleg: explanation,
    };

    const submissionPayload = {
      user_id: user.id,
      opdracht: 'samenwerking_kader',
      route: 'kader',
      rol: role,
      niveau: profile.niveau || 'kader',
      antwoorden: JSON.stringify(antwoordenObject),
      uitleg: explanation,
      score: null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('submissions')
      .upsert(submissionPayload, {
        onConflict: 'user_id,opdracht',
      });

    if (error) {
      console.error(error);
      setFeedback('Opslaan lukt nog niet.');
      setIsSaving(false);
      return;
    }

    await saveRouteProgress(user.id, 4, false);

    setSaved(true);
    setFeedback('Jullie antwoord is opgeslagen.');
    setIsSaving(false);
    await loadExistingSubmission(user.id);
  }

  if (loadingProgress) {
    return (
      <main className="min-h-screen bg-stone-100 px-4 py-8 md:px-8">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-white p-10 text-center shadow-sm">
          <p className="text-lg text-stone-700">Voortgang laden...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-100 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-white p-6 shadow-sm md:p-10">
        <ProgressBar currentStep={currentStep} />

        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">
            Samenwerkingsopdracht kader
          </p>
          <h1 className="mt-3 text-3xl font-bold text-stone-900 md:text-4xl">
            Lees, overleg en vul samen de tank in
          </h1>
          <p className="mt-4 text-lg text-stone-700">{status}</p>

          {partnerName && (
            <div className="mt-3 rounded-2xl bg-green-100 px-4 py-4 text-stone-800">
              <p className="text-base font-semibold">
                Yes, je bent gekoppeld aan: {partnerName}
              </p>
              <p className="mt-1 text-sm font-medium">
                Ga naast {partnerName} zitten.
              </p>
            </div>
          )}

          <p className="mt-4 rounded-xl bg-stone-100 px-4 py-3 text-sm font-medium text-stone-700">
            Je werkt nu aan stap 3: Samenwerken
          </p>
        </div>

        {teacherFeedback && (
          <section className="mx-auto mt-8 max-w-4xl rounded-[2rem] border-2 border-amber-300 bg-amber-50 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-amber-900">
              Feedback van je docent
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-lg leading-8 text-amber-950">
              {teacherFeedback}
            </p>
          </section>
        )}

        {role && !isPaired && (
          <section className="mx-auto mt-10 max-w-3xl rounded-[2rem] bg-blue-50 p-8 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-stone-900">
              Wachten op een medeleerling
            </h2>
            <p className="mt-4 text-lg leading-8 text-stone-700">
              Zodra iemand is gekoppeld, verschijnt hier automatisch de
              opdracht.
            </p>
          </section>
        )}

        {role && isPaired && (
          <>
            <section className="mx-auto mt-10 max-w-4xl">
              {role === 'A' && (
                <div className="rounded-[2rem] bg-blue-50 p-6 text-left shadow-sm">
                  <h2 className="text-xl font-bold text-stone-900">
                    Jouw stukje tekst
                  </h2>
                  <p className="mt-4 text-lg leading-8 text-stone-700">
                    Na de Eerste Wereldoorlog kreeg Duitsland in het Verdrag van
                    Versailles zware straffen opgelegd. Duitsland moest gebied
                    afstaan, herstelbetalingen doen en de schuld van de oorlog
                    accepteren. Veel Duitsers vonden dit oneerlijk en
                    vernederend. Daardoor groeide de ontevredenheid in het land.
                    Ook werkte de democratie van de Republiek van Weimar niet
                    goed, waardoor veel mensen het vertrouwen in de regering
                    verloren.
                  </p>
                </div>
              )}

              {role === 'B' && (
                <div className="rounded-[2rem] bg-green-50 p-6 text-left shadow-sm">
                  <h2 className="text-xl font-bold text-stone-900">
                    Jouw stukje tekst
                  </h2>
                  <p className="mt-4 text-lg leading-8 text-stone-700">
                    Door de economische crisis van de jaren dertig verloren veel
                    mensen hun werk en leefden zij in armoede. In deze onzekere
                    tijd kregen radicale en extreme partijen meer steun. Hitler
                    maakte handig gebruik van de angst en onvrede onder de
                    bevolking. Hij beloofde Duitsland weer sterk te maken en
                    kreeg daardoor steeds meer macht. Zo kon hij stap voor stap
                    de democratie afbreken.
                  </p>
                </div>
              )}
            </section>

            <section className="mx-auto mt-14 max-w-5xl">
              <div
                className={`relative mx-auto h-[420px] w-full max-w-[920px] ${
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

                <div className="absolute bottom-[118px] left-[365px] z-10 flex w-[310px] flex-col gap-2 rounded-[1.5rem] border-4 border-green-950 bg-green-700 p-3 shadow-lg">
                  <input
                    value={answers[0]}
                    onChange={(e) => handleAnswerChange(0, e.target.value)}
                    placeholder="Belangrijke oorzaak 1"
                    className="rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-900 outline-none"
                  />
                  <input
                    value={answers[1]}
                    onChange={(e) => handleAnswerChange(1, e.target.value)}
                    placeholder="Belangrijke oorzaak 2"
                    className="rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-900 outline-none"
                  />
                  <input
                    value={answers[2]}
                    onChange={(e) => handleAnswerChange(2, e.target.value)}
                    placeholder="Belangrijke oorzaak 3"
                    className="rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-900 outline-none"
                  />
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

            <section className="mx-auto mt-8 max-w-4xl">
              <div className="rounded-[2rem] bg-stone-50 p-6 shadow-sm">
                <label className="block text-left text-lg font-semibold text-stone-900">
                  Leg uit hoe deze oorzaken elkaar hebben versterkt en samen
                  hebben geleid tot het ontstaan van de Tweede Wereldoorlog
                </label>
                <textarea
                  value={explanation}
                  onChange={(e) => handleExplanationChange(e.target.value)}
                  placeholder="Schrijf hier uit hoe de oorzaken met elkaar samenhangen en samen tot oorlog hebben geleid..."
                  className="mt-4 min-h-[180px] w-full rounded-2xl border border-stone-300 bg-white p-4 text-base text-stone-900 outline-none"
                />
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <button
                  onClick={checkAnswers}
                  className="rounded-2xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-blue-700"
                >
                  Controleer
                </button>

                {isComplete && (
                  <button
                    onClick={saveSubmission}
                    disabled={isSaving || saved}
                    className="rounded-2xl bg-green-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSaving
                      ? 'Bezig met opslaan...'
                      : saved
                      ? 'Opgeslagen'
                      : 'Opslaan'}
                  </button>
                )}
              </div>

              {feedback && (
                <div
                  className={`mt-6 rounded-2xl px-6 py-4 text-center text-lg font-medium ${
                    showFlame || saved
                      ? 'bg-green-100 text-green-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {feedback}
                </div>
              )}

              {saved && (
                <div className="mt-8 flex justify-center">
                  <Link
                    href="/klaar-kader"
                    className="rounded-2xl bg-amber-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-amber-700"
                  >
                    Ga naar de klaaropdracht →
                  </Link>
                </div>
              )}
            </section>
          </>
        )}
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
          width: 28px;
          height: 28px;
          left: 52px;
          bottom: 6px;
          animation-delay: 0.6s;
        }

        .boom-text {
          font-size: 2rem;
          font-weight: 900;
          color: #b91c1c;
          text-shadow:
            2px 2px 0 #fef3c7,
            4px 4px 0 #7f1d1d;
          animation: boompop 0.45s ease-out;
        }

        @keyframes treadmove {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-28px);
          }
        }

        @keyframes flameblast {
          0% {
            transform: scaleX(0.4) translateY(-50%);
            opacity: 0;
          }
          100% {
            transform: scaleX(1) translateY(-50%);
            opacity: 1;
          }
        }

        @keyframes smokefloat {
          0% {
            transform: translateY(0) scale(0.8);
            opacity: 0.55;
          }
          100% {
            transform: translateY(-70px) translateX(16px) scale(1.4);
            opacity: 0;
          }
        }

        @keyframes boompop {
          0% {
            transform: scale(0.3) rotate(-8deg);
            opacity: 0;
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }

        @keyframes tankshake {
          0% {
            transform: translateX(0);
          }
          20% {
            transform: translateX(-6px);
          }
          40% {
            transform: translateX(6px);
          }
          60% {
            transform: translateX(-4px);
          }
          80% {
            transform: translateX(4px);
          }
          100% {
            transform: translateX(0);
          }
        }
      `}</style>
    </main>
  );
}