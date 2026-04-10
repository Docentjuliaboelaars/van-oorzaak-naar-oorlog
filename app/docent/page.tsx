'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

type Submission = {
  id: string;
  created_at: string;
  user_id: string;
  opdracht: string | null;
  route: string | null;
  rol: string | null;
  antwoorden: string | null;
  uitleg: string | null;
  feedback_docent?: string | null;
  feedback_updated_at?: string | null;
};

type Exitcard = {
  id: string;
  created_at: string;
  naam: string | null;
  oorzaak_1: string | null;
  oorzaak_2: string | null;
  causale_uitleg: string | null;
  vervolg_keuze: string | null;
  website_score: number | null;
  vraag: string | null;
  fijn_aan_website_of_les: string | null;
  verbeterpunt_website_of_les: string | null;
  feedback?: string | null;
};

type ParsedAntwoorden = {
  naam?: string;
  niveau?: string;
  partner?: string;
  partnerName?: string;
  student1?: string;
  student2?: string;
  student1Naam?: string;
  student2Naam?: string;
  oorzaken?: string[];
  gekozenOorzaken?: string[];
  geselecteerdeOorzaken?: string[];
  selectedCauses?: string[];
  gezamenlijkeUitleg?: string;
  togetherText?: string;
  uitleg?: string;
  vraag1?: string;
  vraag2?: string;
  vraag3?: string;
  score?: number;
  volgendeRoute?: string;
  watGeleerd1?: string;
  watGeleerd2?: string;
  keuze?: string;
  vraag?: string;
};

type DuoGroup = {
  duoKey: string;
  student1: string;
  student2: string;
  items: Submission[];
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

function getStudentNames(submission: Submission) {
  const parsed = parseAntwoorden(submission.antwoorden);

  const student1 =
    parsed?.student1Naam || parsed?.student1 || parsed?.naam || '';

  const student2 =
    parsed?.student2Naam ||
    parsed?.student2 ||
    parsed?.partnerName ||
    parsed?.partner ||
    '';

  return {
    student1,
    student2,
  };
}

function getRouteLabel(submission: Submission) {
  const parsed = parseAntwoorden(submission.antwoorden);

  return submission.route || parsed?.niveau || parsed?.volgendeRoute || '';
}

function getSamenwerkingData(submission: Submission) {
  const parsed = parseAntwoorden(submission.antwoorden);

  const gekozenOorzaken =
    parsed?.geselecteerdeOorzaken ||
    parsed?.gekozenOorzaken ||
    parsed?.selectedCauses ||
    parsed?.oorzaken ||
    [];

  const gezamenlijkeUitleg =
    parsed?.gezamenlijkeUitleg ||
    parsed?.togetherText ||
    parsed?.uitleg ||
    submission.uitleg ||
    '';

  const { student1, student2 } = getStudentNames(submission);

  return {
    student1: student1 || '-',
    student2: student2 || '-',
    gekozenOorzaken,
    gezamenlijkeUitleg,
  };
}

function getExitcardScoreEmoji(score: number | null) {
  if (!score) return '😐';
  if (score <= 2) return '☹';
  if (score === 3) return '😐';
  if (score === 4) return '🙂';
  return '😄';
}

export default function Docentenpagina() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [exitcards, setExitcards] = useState<Exitcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [feedbackInputs, setFeedbackInputs] = useState<Record<string, string>>(
    {}
  );
  const [savingFeedbackKey, setSavingFeedbackKey] = useState<string | null>(
    null
  );

  const [zoekterm, setZoekterm] = useState('');
  const [opdrachtFilter, setOpdrachtFilter] = useState('alles');
  const [routeFilter, setRouteFilter] = useState('alles');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setErrorMessage('');

    const [submissionsRes, exitcardsRes] = await Promise.all([
      supabase.from('submissions').select('*').order('created_at', {
        ascending: false,
      }),
      supabase.from('exitcards').select('*').order('created_at', {
        ascending: false,
      }),
    ]);

    if (submissionsRes.error) {
      setErrorMessage('Fout bij ophalen van inzendingen.');
      setLoading(false);
      return;
    }

    if (exitcardsRes.error) {
      setErrorMessage('Fout bij ophalen van exitcards.');
      setLoading(false);
      return;
    }

    const submissionResult = submissionsRes.data || [];
    const exitcardResult = exitcardsRes.data || [];

    setSubmissions(submissionResult);
    setExitcards(exitcardResult);

    const startFeedbacks: Record<string, string> = {};

    submissionResult.forEach((item) => {
      startFeedbacks[`submission-${item.id}`] = item.feedback_docent || '';
    });

    exitcardResult.forEach((item) => {
      startFeedbacks[`exitcard-${item.id}`] = item.feedback || '';
    });

    setFeedbackInputs(startFeedbacks);
    setLoading(false);
  }

  function matchesZoektermSubmission(submission: Submission, term: string) {
    if (!term.trim()) return true;

    const lowerTerm = term.toLowerCase();
    const parsed = parseAntwoorden(submission.antwoorden);
    const opdrachtLabel = getOpdrachtLabel(submission.opdracht).toLowerCase();
    const route = getRouteLabel(submission).toLowerCase();
    const rawAntwoorden = (submission.antwoorden || '').toLowerCase();

    const { student1, student2 } = getStudentNames(submission);

    const fields = [
      student1,
      student2,
      parsed?.naam,
      parsed?.partner,
      parsed?.partnerName,
      submission.user_id,
      opdrachtLabel,
      route,
      rawAntwoorden,
      submission.uitleg || '',
      submission.feedback_docent || '',
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return fields.includes(lowerTerm);
  }

  function matchesZoektermExitcard(exitcard: Exitcard, term: string) {
    if (!term.trim()) return true;

    const lowerTerm = term.toLowerCase();

    const fields = [
      exitcard.naam || '',
      exitcard.oorzaak_1 || '',
      exitcard.oorzaak_2 || '',
      exitcard.causale_uitleg || '',
      exitcard.vervolg_keuze || '',
      exitcard.vraag || '',
      exitcard.fijn_aan_website_of_les || '',
      exitcard.verbeterpunt_website_of_les || '',
      exitcard.feedback || '',
      'exit-ticket',
    ]
      .join(' ')
      .toLowerCase();

    return fields.includes(lowerTerm);
  }

  async function saveSubmissionFeedback(submissionId: string) {
    const key = `submission-${submissionId}`;
    setSavingFeedbackKey(key);

    const nieuweFeedback = feedbackInputs[key] || '';
    const updatedAt = new Date().toISOString();

    const { error } = await supabase
      .from('submissions')
      .update({
        feedback_docent: nieuweFeedback,
        feedback_updated_at: updatedAt,
      })
      .eq('id', submissionId);

    if (error) {
      alert('Opslaan van feedback is mislukt.');
      setSavingFeedbackKey(null);
      return;
    }

    setSubmissions((prev) =>
      prev.map((item) =>
        item.id === submissionId
          ? {
              ...item,
              feedback_docent: nieuweFeedback,
              feedback_updated_at: updatedAt,
            }
          : item
      )
    );

    setSavingFeedbackKey(null);
    alert('Feedback opgeslagen.');
  }

  async function saveExitcardFeedback(exitcardId: string) {
    const key = `exitcard-${exitcardId}`;
    setSavingFeedbackKey(key);

    const { error } = await supabase
      .from('exitcards')
      .update({ feedback: feedbackInputs[key] || '' })
      .eq('id', exitcardId);

    if (error) {
      alert('Opslaan van feedback is mislukt.');
      setSavingFeedbackKey(null);
      return;
    }

    setExitcards((prev) =>
      prev.map((item) =>
        item.id === exitcardId
          ? { ...item, feedback: feedbackInputs[key] || '' }
          : item
      )
    );

    setSavingFeedbackKey(null);
    alert('Feedback opgeslagen.');
  }

  const opdrachtOpties = [
    'alles',
    'Nulmeting',
    'Basisopdracht',
    'Kaderopdracht',
    'Samenwerking basis',
    'Samenwerking kader',
    'Exit-ticket',
  ];

  const routeOpties = ['alles', 'basis', 'kader'];

  const gefilterdeSubmissions = useMemo(() => {
    return submissions.filter((submission) => {
      const opdrachtLabel = getOpdrachtLabel(submission.opdracht);
      const routeLabel = getRouteLabel(submission);

      const matchOpdracht =
        opdrachtFilter === 'alles' || opdrachtLabel === opdrachtFilter;

      const matchRoute = routeFilter === 'alles' || routeLabel === routeFilter;

      const matchZoekterm = matchesZoektermSubmission(submission, zoekterm);

      return matchOpdracht && matchRoute && matchZoekterm;
    });
  }, [submissions, opdrachtFilter, routeFilter, zoekterm]);

  const gefilterdeExitcards = useMemo(() => {
    return exitcards.filter((exitcard) => {
      const matchOpdracht =
        opdrachtFilter === 'alles' || opdrachtFilter === 'Exit-ticket';

      const matchRoute = routeFilter === 'alles';
      const matchZoekterm = matchesZoektermExitcard(exitcard, zoekterm);

      return matchOpdracht && matchRoute && matchZoekterm;
    });
  }, [exitcards, opdrachtFilter, routeFilter, zoekterm]);

  const individueleSubmissions = useMemo(() => {
    return gefilterdeSubmissions.filter((item) => {
      const opdrachtLabel = getOpdrachtLabel(item.opdracht).toLowerCase();
      return !opdrachtLabel.includes('samenwerking');
    });
  }, [gefilterdeSubmissions]);

  const samenwerkingSubmissions = useMemo(() => {
    return gefilterdeSubmissions.filter((item) => {
      const opdrachtLabel = getOpdrachtLabel(item.opdracht).toLowerCase();
      return opdrachtLabel.includes('samenwerking');
    });
  }, [gefilterdeSubmissions]);

  const samenwerkingGroepen = useMemo(() => {
    const map = new Map<string, DuoGroup>();

    samenwerkingSubmissions.forEach((submission) => {
      const { student1, student2 } = getSamenwerkingData(submission);

      const naam1 = student1?.trim() || 'Onbekend';
      const naam2 = student2?.trim() || 'Onbekend';

      const sortedNames = [naam1, naam2].sort((a, b) =>
        a.localeCompare(b, 'nl')
      );
      const duoKey = `${sortedNames[0]}___${sortedNames[1]}`;

      if (!map.has(duoKey)) {
        map.set(duoKey, {
          duoKey,
          student1: sortedNames[0],
          student2: sortedNames[1],
          items: [],
        });
      }

      map.get(duoKey)!.items.push(submission);
    });

    return Array.from(map.values()).sort((a, b) =>
      `${a.student1} ${a.student2}`.localeCompare(
        `${b.student1} ${b.student2}`,
        'nl'
      )
    );
  }, [samenwerkingSubmissions]);

  const gegroepeerdeIndividueleSubmissions = useMemo(() => {
    const groepen: Record<string, Submission[]> = {};

    individueleSubmissions.forEach((submission) => {
      const label = getOpdrachtLabel(submission.opdracht);
      if (!groepen[label]) groepen[label] = [];
      groepen[label].push(submission);
    });

    return groepen;
  }, [individueleSubmissions]);

  function renderSubmissionAntwoorden(submission: Submission) {
    const parsed = parseAntwoorden(submission.antwoorden);
    const opdracht = (submission.opdracht || '').toLowerCase();

    if (!parsed) {
      return (
        <div className="mt-2 whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
          {submission.antwoorden || 'Geen antwoorden gevonden.'}
        </div>
      );
    }

    if (opdracht.includes('samenwerking')) {
      const { student1, student2, gekozenOorzaken, gezamenlijkeUitleg } =
        getSamenwerkingData(submission);

      return (
        <div className="mt-3 space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Leerling 1
              </p>
              <p className="mt-1 text-sm text-gray-900">{student1}</p>
            </div>

            <div className="rounded-xl bg-purple-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-purple-700">
                Leerling 2
              </p>
              <p className="mt-1 text-sm text-gray-900">{student2}</p>
            </div>
          </div>

          <div className="rounded-xl bg-orange-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">
              Gekozen oorzaken
            </p>

            {Array.isArray(gekozenOorzaken) && gekozenOorzaken.length > 0 ? (
              <ul className="mt-2 list-disc pl-5 text-sm text-gray-900">
                {gekozenOorzaken.map((oorzaak, index) => (
                  <li key={`${oorzaak}-${index}`}>{oorzaak}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-gray-600">
                Geen oorzaken ingevuld.
              </p>
            )}
          </div>

          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
              Gezamenlijke uitleg
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-900">
              {gezamenlijkeUitleg || 'Geen gezamenlijke uitleg ingevuld.'}
            </p>
          </div>
        </div>
      );
    }

    if (opdracht.includes('nulmeting')) {
      return (
        <div className="mt-3 space-y-3">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-700">
              Naam
            </p>
            <p className="mt-1 text-sm text-gray-900">{parsed.naam || '-'}</p>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                Vraag 1
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {parsed.vraag1 || '-'}
              </p>
            </div>
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                Vraag 2
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {parsed.vraag2 || '-'}
              </p>
            </div>
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                Vraag 3
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {parsed.vraag3 || '-'}
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-green-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                Score
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {typeof parsed.score === 'number'
                  ? `${parsed.score} punten`
                  : '-'}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Volgende route
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {getRouteLabel(submission) || '-'}
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (opdracht.includes('exit')) {
      return (
        <div className="mt-3 rounded-xl bg-yellow-50 p-4">
          <p className="text-sm text-gray-900">
            Deze exit-ticket staat nu in de aparte tabel{' '}
            <strong>exitcards</strong>.
          </p>
        </div>
      );
    }

    return (
      <div className="mt-3 space-y-3">
        {Object.entries(parsed).map(([key, value]) => (
          <div key={key} className="rounded-xl bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-700">
              {key}
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
              {Array.isArray(value) ? value.join(', ') : String(value ?? '-')}
            </p>
          </div>
        ))}

        {submission.uitleg && (
          <div className="rounded-xl bg-yellow-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-yellow-700">
              Uitleg
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
              {submission.uitleg}
            </p>
          </div>
        )}
      </div>
    );
  }

  function renderExitcardAntwoorden(exitcard: Exitcard) {
    return (
      <div className="mt-3 space-y-3">
        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-700">
            Naam
          </p>
          <p className="mt-1 text-sm text-gray-900">{exitcard.naam || '-'}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl bg-yellow-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-yellow-700">
              Oorzaak 1
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
              {exitcard.oorzaak_1 || '-'}
            </p>
          </div>

          <div className="rounded-xl bg-yellow-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-yellow-700">
              Oorzaak 2
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
              {exitcard.oorzaak_2 || '-'}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-orange-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">
            Causale uitleg
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
            {exitcard.causale_uitleg || '-'}
          </p>
        </div>

        <div className="rounded-xl bg-blue-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            ABC-keuze
          </p>
          <p className="mt-1 text-sm text-gray-900">
            {exitcard.vervolg_keuze || '-'}
          </p>
        </div>

        <div className="rounded-xl bg-green-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
            Vraag van leerling
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
            {exitcard.vraag || '-'}
          </p>
        </div>

        <div className="rounded-xl bg-purple-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-purple-700">
            Leeropbrengst les/website
          </p>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-3xl">
              {getExitcardScoreEmoji(exitcard.website_score)}
            </span>
            <p className="text-sm text-gray-900">
              {exitcard.website_score ? `${exitcard.website_score}/5` : '-'}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-emerald-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Wat werkte fijn of goed
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
            {exitcard.fijn_aan_website_of_les || '-'}
          </p>
        </div>

        <div className="rounded-xl bg-rose-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
            Verbeterpunt voor website of les
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
            {exitcard.verbeterpunt_website_of_les || '-'}
          </p>
        </div>
      </div>
    );
  }

  function renderSubmissionFeedbackSection(submission: Submission) {
    const key = `submission-${submission.id}`;

    return (
      <div className="mt-6 border-t pt-4">
        <label className="mb-2 block text-sm font-semibold text-gray-800">
          Feedback voor leerling(en)
        </label>

        <textarea
          value={feedbackInputs[key] || ''}
          onChange={(e) =>
            setFeedbackInputs((prev) => ({
              ...prev,
              [key]: e.target.value,
            }))
          }
          rows={4}
          className="w-full rounded-xl border border-gray-300 p-3 text-sm outline-none focus:border-blue-500"
          placeholder="Typ hier feedback..."
        />

        <div className="mt-3">
          <button
            onClick={() => saveSubmissionFeedback(submission.id)}
            disabled={savingFeedbackKey === key}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {savingFeedbackKey === key ? 'Opslaan...' : 'Feedback opslaan'}
          </button>
        </div>

        {submission.feedback_docent && (
          <div className="mt-4 rounded-xl bg-blue-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Opgeslagen feedback
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-900">
              {submission.feedback_docent}
            </p>

            {submission.feedback_updated_at && (
              <p className="mt-2 text-xs text-blue-700">
                Opgeslagen op: {formatDate(submission.feedback_updated_at)}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  function renderExitcardFeedbackSection(exitcard: Exitcard) {
    const key = `exitcard-${exitcard.id}`;

    return (
      <div className="mt-6 border-t pt-4">
        <label className="mb-2 block text-sm font-semibold text-gray-800">
          Feedback op exit-ticket
        </label>

        <textarea
          value={feedbackInputs[key] || ''}
          onChange={(e) =>
            setFeedbackInputs((prev) => ({
              ...prev,
              [key]: e.target.value,
            }))
          }
          rows={4}
          className="w-full rounded-xl border border-gray-300 p-3 text-sm outline-none focus:border-blue-500"
          placeholder="Typ hier feedback..."
        />

        <div className="mt-3">
          <button
            onClick={() => saveExitcardFeedback(exitcard.id)}
            disabled={savingFeedbackKey === key}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {savingFeedbackKey === key ? 'Opslaan...' : 'Feedback opslaan'}
          </button>
        </div>

        {exitcard.feedback && (
          <div className="mt-4 rounded-xl bg-blue-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Opgeslagen feedback
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-900">
              {exitcard.feedback}
            </p>
          </div>
        )}
      </div>
    );
  }

  function renderSubmissionCard(submission: Submission) {
    return (
      <div
        key={submission.id}
        className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5"
      >
        <div className="grid gap-3 md:grid-cols-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Ingeleverd op
            </p>
            <p className="mt-1 text-sm text-gray-900">
              {formatDate(submission.created_at)}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Gebruiker
            </p>
            <p className="mt-1 break-all text-sm text-gray-900">
              {submission.user_id}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Route
            </p>
            <p className="mt-1 text-sm text-gray-900">
              {getRouteLabel(submission) || '-'}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Rol
            </p>
            <p className="mt-1 text-sm text-gray-900">
              {submission.rol || '-'}
            </p>
          </div>
        </div>

        {renderSubmissionAntwoorden(submission)}
        {renderSubmissionFeedbackSection(submission)}
      </div>
    );
  }

  function renderExitcardCard(exitcard: Exitcard) {
    return (
      <div
        key={exitcard.id}
        className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5"
      >
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Opdracht
            </p>
            <p className="mt-1 text-sm text-gray-900">Exit-ticket</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Ingeleverd op
            </p>
            <p className="mt-1 text-sm text-gray-900">
              {formatDate(exitcard.created_at)}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Route
            </p>
            <p className="mt-1 text-sm text-gray-900">-</p>
          </div>
        </div>

        {renderExitcardAntwoorden(exitcard)}
        {renderExitcardFeedbackSection(exitcard)}
      </div>
    );
  }

  const totaalAantal =
    gefilterdeSubmissions.length + gefilterdeExitcards.length;
  const aantalSamenwerking = samenwerkingSubmissions.length;
  const aantalIndividueel = individueleSubmissions.length;
  const aantalExitcards = gefilterdeExitcards.length;

  return (
    <main className="min-h-screen bg-[#f8f5ef] px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Docentenpagina</h1>
            <p className="mt-2 text-gray-700">
              Bekijk hier alle inzendingen van leerlingen, inclusief
              samenwerkingsopdrachten en exit-tickets.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/docent-les1"
              className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
            >
              Naar uitleg les 1
            </Link>

            <Link
              href="/"
              className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Terug naar home
            </Link>
          </div>
        </div>

        <div className="mb-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Zoeken en filteren
          </h2>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Zoek op leerling, partner of tekst
              </label>
              <input
                type="text"
                value={zoekterm}
                onChange={(e) => setZoekterm(e.target.value)}
                placeholder="Bijvoorbeeld: Julia"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Filter op opdracht
              </label>
              <select
                value={opdrachtFilter}
                onChange={(e) => setOpdrachtFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                {opdrachtOpties.map((optie) => (
                  <option key={optie} value={optie}>
                    {optie === 'alles' ? 'Alle opdrachten' : optie}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Filter op route
              </label>
              <select
                value={routeFilter}
                onChange={(e) => setRouteFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                {routeOpties.map((optie) => (
                  <option key={optie} value={optie}>
                    {optie === 'alles' ? 'Alle routes' : optie}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-4">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Totaal zichtbaar
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {totaalAantal}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Individuele inzendingen
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {aantalIndividueel}
              </p>
            </div>

            <div className="rounded-xl bg-purple-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-purple-700">
                Samenwerking inzendingen
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {aantalSamenwerking}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                Exit-tickets
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {aantalExitcards}
              </p>
            </div>
          </div>
        </div>

        {loading && (
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-gray-700">Inzendingen laden...</p>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-2xl bg-red-100 p-4 text-red-700">
            {errorMessage}
          </div>
        )}

        {!loading && totaalAantal === 0 && (
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-gray-700">
              Er zijn geen resultaten voor deze filters.
            </p>
          </div>
        )}

        {!loading && samenwerkingGroepen.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 text-2xl font-bold text-gray-900">
              Samenwerkingsopdrachten per duo
            </h2>

            <div className="space-y-6">
              {samenwerkingGroepen.map((groep) => (
                <div
                  key={groep.duoKey}
                  className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5"
                >
                  <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Duo: {groep.student1} + {groep.student2}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Aantal inzendingen: {groep.items.length}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {groep.items.map((submission) => (
                      <div
                        key={submission.id}
                        className="rounded-2xl border border-gray-200 bg-[#fafafa] p-5"
                      >
                        <div className="mb-3 grid gap-3 md:grid-cols-4">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Opdracht
                            </p>
                            <p className="mt-1 text-sm text-gray-900">
                              {getOpdrachtLabel(submission.opdracht)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Ingeleverd op
                            </p>
                            <p className="mt-1 text-sm text-gray-900">
                              {formatDate(submission.created_at)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Route
                            </p>
                            <p className="mt-1 text-sm text-gray-900">
                              {getRouteLabel(submission) || '-'}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Gebruiker
                            </p>
                            <p className="mt-1 break-all text-sm text-gray-900">
                              {submission.user_id}
                            </p>
                          </div>
                        </div>

                        {renderSubmissionAntwoorden(submission)}
                        {renderSubmissionFeedbackSection(submission)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {!loading &&
          Object.entries(gegroepeerdeIndividueleSubmissions).map(
            ([groepNaam, items]) => (
              <section key={groepNaam} className="mb-10">
                <h2 className="mb-4 text-2xl font-bold text-gray-900">
                  {groepNaam}
                </h2>

                <div className="space-y-5">
                  {items.map((submission) => renderSubmissionCard(submission))}
                </div>
              </section>
            )
          )}

        {!loading && gefilterdeExitcards.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 text-2xl font-bold text-gray-900">
              Exit-tickets
            </h2>

            <div className="space-y-5">
              {gefilterdeExitcards.map((exitcard) =>
                renderExitcardCard(exitcard)
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
