'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import ProgressBar from '../../components/ProgressBar';

const causes = [
  'Verdrag van Versailles',
  'Economische crisis',
  'Hitler aan de macht',
  'Ontevredenheid in Duitsland',
  'Zwakke Volkenbond',
  'Politiek van appeasement',
  'Nationalisme',
  'Bewapening van Duitsland',
];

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
  const [student1, setStudent1] = useState('');
  const [student2, setStudent2] = useState('');
  const [togetherText, setTogetherText] = useState('');
  const [selectedCauses, setSelectedCauses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [partnerName, setPartnerName] = useState('');
  const [roomId, setRoomId] = useState<string | null>(null);
  const [role, setRole] = useState<'A' | 'B' | null>(null);
  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [currentStep, setCurrentStep] = useState(3);

  useEffect(() => {
    async function getUserAndPartner() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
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

      const { data: room } = await supabase
        .from('rooms')
        .select('*')
        .eq('route', 'kader')
        .or(`user1.eq.${user.id},user2.eq.${user.id}`)
        .order('id', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (room) {
        setRoomId(room.id);

        if (room.user1 === user.id) {
          setRole('A');
        } else if (room.user2 === user.id) {
          setRole('B');
        }

        const partnerId = room.user1 === user.id ? room.user2 : room.user1;

        if (partnerId) {
          const { data: partnerProfile } = await supabase
            .from('profiles')
            .select('full_name, naam')
            .eq('id', partnerId)
            .maybeSingle();

          const echtePartnerNaam =
            partnerProfile?.full_name?.trim() ||
            partnerProfile?.naam?.trim() ||
            '';

          if (echtePartnerNaam) {
            setPartnerName(echtePartnerNaam);
          }
        }
      }

      setLoadingProgress(false);
    }

    getUserAndPartner();
  }, []);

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
      return;
    }

    setCurrentStep(veiligeStap);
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

        if (Array.isArray(parsed?.gekozenOorzaken)) {
          setSelectedCauses(parsed.gekozenOorzaken);
        }
        if (parsed?.uitlegLeerling1) {
          setStudent1(parsed.uitlegLeerling1);
        }
        if (parsed?.uitlegLeerling2) {
          setStudent2(parsed.uitlegLeerling2);
        }
        if (parsed?.gezamenlijkeUitleg) {
          setTogetherText(parsed.gezamenlijkeUitleg);
        }
        if (parsed?.partnerName || parsed?.partner) {
          setPartnerName(parsed.partnerName || parsed.partner);
        }
        if (parsed?.roomId) {
          setRoomId(parsed.roomId);
        }
        if (parsed?.rol) {
          setRole(parsed.rol);
        }
      } catch {}
    }

    if (data.feedback) {
      setTeacherFeedback(data.feedback);
    } else {
      setTeacherFeedback('');
    }

    if (data.antwoorden || data.uitleg) {
      setSaved(true);
    }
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

  async function toggleCause(cause: string) {
    if (!userId) return;

    setSelectedCauses((prev) =>
      prev.includes(cause)
        ? prev.filter((item) => item !== cause)
        : [...prev, cause]
    );

    setSaved(false);
    setError('');
    await markStep3IfNeeded();
  }

  async function handleStudent1Change(value: string) {
    setStudent1(value);
    setSaved(false);
    setError('');
    await markStep3IfNeeded();
  }

  async function handleStudent2Change(value: string) {
    setStudent2(value);
    setSaved(false);
    setError('');
    await markStep3IfNeeded();
  }

  async function handleTogetherTextChange(value: string) {
    setTogetherText(value);
    setSaved(false);
    setError('');
    await markStep3IfNeeded();
  }

  async function handleSave() {
    setLoading(true);
    setError('');
    setSaved(false);

    try {
      if (!userId) {
        setError('Je bent niet ingelogd.');
        setLoading(false);
        return;
      }

      if (selectedCauses.length === 0) {
        setError('Kies eerst minimaal één oorzaak.');
        setLoading(false);
        return;
      }

      if (!student1.trim() || !student2.trim() || !togetherText.trim()) {
        setError('Vul alle uitlegvelden in.');
        setLoading(false);
        return;
      }

      const profile = await getProfile(userId);

      const antwoordenObject = {
        naam: profile.naam,
        niveau: profile.niveau,
        student1Naam: profile.naam,
        student2Naam: partnerName || '',
        partner: partnerName || '',
        partnerName: partnerName || '',
        gekozenOorzaken: selectedCauses,
        uitlegLeerling1: student1,
        uitlegLeerling2: student2,
        gezamenlijkeUitleg: togetherText,
        samengewerktMet: partnerName || '',
        route: 'kader',
        opdracht: 'samenwerking_kader',
        roomId: roomId,
        rol: role,
      };

      const { error: saveError } = await supabase.from('submissions').upsert(
        {
          user_id: userId,
          opdracht: 'samenwerking_kader',
          route: 'kader',
          rol: role,
          niveau: profile.niveau || 'kader',
          antwoorden: JSON.stringify(antwoordenObject),
          uitleg: togetherText,
          score: null,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id,opdracht',
        }
      );

      if (saveError) {
        console.error(saveError);
        setError(`Opslaan is niet gelukt: ${saveError.message}`);
      } else {
        await saveRouteProgress(userId, 4, false);
        setSaved(true);
        await loadExistingSubmission(userId);
      }
    } catch (err) {
      console.error(err);
      setError('Er ging iets mis bij het opslaan.');
    }

    setLoading(false);
  }

  if (loadingProgress) {
    return (
      <main className="min-h-screen bg-[#f4efe6] px-4 py-8">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-6 text-center shadow-lg md:p-10">
          <p className="text-lg text-[#5d4037]">Voortgang laden...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4efe6] px-4 py-8">
      <div className="mx-auto max-w-5xl rounded-3xl bg-white p-6 shadow-lg md:p-10">
        <ProgressBar currentStep={currentStep} />

        <h1 className="mb-4 text-3xl font-bold text-[#4e342e]">
          Samenwerking – Kader
        </h1>

        <p className="mb-6 text-lg text-[#5d4037]">
          Werk samen aan deze opdracht. Kies oorzaken van de Tweede Wereldoorlog
          en leg daarna ieder apart én samen uit hoe deze oorzaken met elkaar
          samenhangen.
        </p>

        <p className="mb-6 rounded-xl bg-stone-100 px-4 py-3 text-sm font-medium text-stone-700">
          Je werkt nu aan stap 3: Samenwerken
        </p>

        {teacherFeedback && (
          <div className="mb-6 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5">
            <h2 className="text-xl font-bold text-amber-900">
              Feedback van je docent
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-lg text-amber-950">
              {teacherFeedback}
            </p>
          </div>
        )}

        {partnerName && (
          <p className="mb-6 rounded-xl bg-green-100 px-4 py-3 font-semibold text-green-800">
            Je werkt samen met: {partnerName}
          </p>
        )}

        <div className="mb-8 rounded-2xl bg-[#efe7dc] p-5">
          <h2 className="mb-3 text-xl font-semibold text-[#4e342e]">
            Stap 1: Kies de oorzaken
          </h2>

          <p className="mb-4 text-[#5d4037]">
            Kies samen de oorzaken die volgens jullie belangrijk zijn.
          </p>

          <div className="grid gap-3 md:grid-cols-2">
            {causes.map((cause) => {
              const active = selectedCauses.includes(cause);

              return (
                <button
                  key={cause}
                  type="button"
                  onClick={() => toggleCause(cause)}
                  className={`rounded-xl border-2 px-4 py-3 text-left font-medium transition ${
                    active
                      ? 'border-[#8d6e63] bg-[#d7ccc8] text-[#3e2723]'
                      : 'border-[#d7ccc8] bg-white text-[#5d4037] hover:bg-[#f7f1ea]'
                  }`}
                >
                  {cause}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-8 rounded-2xl bg-[#f7f1ea] p-5">
          <h2 className="mb-3 text-xl font-semibold text-[#4e342e]">
            Stap 2: Uitleg van leerling 1
          </h2>
          <textarea
            value={student1}
            onChange={(e) => handleStudent1Change(e.target.value)}
            placeholder="Schrijf hier uit hoe jij denkt dat de gekozen oorzaken met elkaar samenhangen..."
            className="min-h-[140px] w-full rounded-xl border border-[#ccb9aa] p-4 text-[#3e2723] outline-none focus:border-[#8d6e63]"
          />
        </div>

        <div className="mb-8 rounded-2xl bg-[#f7f1ea] p-5">
          <h2 className="mb-3 text-xl font-semibold text-[#4e342e]">
            Stap 3: Uitleg van leerling 2
          </h2>
          <textarea
            value={student2}
            onChange={(e) => handleStudent2Change(e.target.value)}
            placeholder="Schrijf hier uit hoe jij denkt dat de gekozen oorzaken met elkaar samenhangen..."
            className="min-h-[140px] w-full rounded-xl border border-[#ccb9aa] p-4 text-[#3e2723] outline-none focus:border-[#8d6e63]"
          />
        </div>

        <div className="mb-8 rounded-2xl bg-[#efe7dc] p-5">
          <h2 className="mb-3 text-xl font-semibold text-[#4e342e]">
            Stap 4: Jullie gezamenlijke uitleg
          </h2>
          <p className="mb-3 text-[#5d4037]">
            Bespreek samen jullie antwoorden en schrijf hier jullie gezamenlijke
            uitleg op.
          </p>
          <textarea
            value={togetherText}
            onChange={(e) => handleTogetherTextChange(e.target.value)}
            placeholder="Schrijf hier jullie gezamenlijke uitleg..."
            className="min-h-[160px] w-full rounded-xl border border-[#ccb9aa] p-4 text-[#3e2723] outline-none focus:border-[#8d6e63]"
          />
        </div>

        <div className="mb-8 rounded-3xl border-4 border-[#6d4c41] bg-[#c8b6a6] p-6">
          <h2 className="mb-4 text-center text-2xl font-bold text-[#3e2723]">
            Tank van oorzaken
          </h2>

          <div className="relative mx-auto mt-4 max-w-3xl">
            <div className="relative h-52">
              <div className="absolute bottom-0 left-0 right-0 mx-auto h-28 w-full rounded-[40px] border-4 border-[#4e342e] bg-[#8d6e63]" />
              <div className="absolute bottom-20 left-[18%] h-16 w-40 rounded-t-[30px] border-4 border-[#4e342e] bg-[#a1887f]" />
              <div className="absolute bottom-28 left-[48%] h-5 w-52 rounded-r-full border-4 border-l-0 border-[#4e342e] bg-[#6d4c41]" />

              <div className="absolute bottom-5 left-0 right-0 flex flex-wrap justify-center gap-3 px-4">
                {selectedCauses.length === 0 ? (
                  <div className="rounded-xl bg-white/80 px-4 py-2 text-sm text-[#4e342e]">
                    Kies hierboven oorzaken en zie ze hier terug in de tank.
                  </div>
                ) : (
                  selectedCauses.map((cause) => (
                    <div
                      key={cause}
                      className="rounded-full border-2 border-[#4e342e] bg-[#f5e6cc] px-4 py-2 text-sm font-medium text-[#3e2723]"
                    >
                      {cause}
                    </div>
                  ))
                )}
              </div>

              {selectedCauses.length > 0 && (
                <div className="absolute right-[-10px] top-[30px] text-4xl animate-pulse">
                  🔥
                </div>
              )}
            </div>
          </div>
        </div>

        {error && (
          <p className="mb-4 rounded-xl bg-red-100 px-4 py-3 text-red-700">
            {error}
          </p>
        )}

        {saved && (
          <p className="mb-4 rounded-xl bg-green-100 px-4 py-3 text-green-700">
            Je antwoord is opgeslagen.
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleSave}
            disabled={loading}
            className="rounded-xl bg-[#6d4c41] px-6 py-3 font-semibold text-white transition hover:bg-[#5d4037] disabled:opacity-60"
          >
            {loading ? 'Opslaan...' : 'Opslaan'}
          </button>
        </div>

        {saved && (
          <div className="mt-6">
            <Link
              href="/kader/klaar"
              className="inline-block rounded-xl bg-[#d7ccc8] px-6 py-3 text-center font-semibold text-[#3e2723] transition hover:bg-[#c5b7b1]"
            >
              Naar klaaropdrachten
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
