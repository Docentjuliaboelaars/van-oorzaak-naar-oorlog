'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Submission = {
  id: string;
  student_email: string | null;
  assignment_key: string;
  level: string;
  assignment_type: string;
  selected_causes: string[] | null;
  reflection_answer: string | null;
  teacher_feedback: string | null;
  is_correct: boolean;
  created_at: string;
};

export default function KaderTankDocentPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchSubmissions = async () => {
      const { data, error } = await supabase
        .from('submission')
        .select('*')
        .eq('assignment_key', 'kader_tank')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setSubmissions(data);

        const initialFeedback: Record<string, string> = {};
        data.forEach((submission) => {
          initialFeedback[submission.id] = submission.teacher_feedback || '';
        });
        setFeedbackMap(initialFeedback);
      }

      setLoading(false);
    };

    fetchSubmissions();
  }, []);

  const handleFeedbackChange = (id: string, value: string) => {
    setFeedbackMap((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const saveFeedback = async (id: string) => {
    setSavingId(id);

    const feedbackText = feedbackMap[id] || '';

    const { error } = await supabase
      .from('submission')
      .update({ teacher_feedback: feedbackText })
      .eq('id', id);

    if (!error) {
      setSubmissions((prev) =>
        prev.map((submission) =>
          submission.id === id
            ? { ...submission, teacher_feedback: feedbackText }
            : submission
        )
      );
    }

    setSavingId(null);
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#f8fafc',
        padding: '32px 16px',
      }}
    >
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
        }}
      >
        <h1 style={{ marginBottom: '24px' }}>Docentenpagina - Kader tank</h1>

        {loading ? (
          <p>Bezig met laden...</p>
        ) : submissions.length === 0 ? (
          <p>Nog geen inzendingen gevonden.</p>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {submissions.map((submission) => (
              <div
                key={submission.id}
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '20px',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
                }}
              >
                <p>
                  <strong>Leerling:</strong>{' '}
                  {submission.student_email || 'Onbekend'}
                </p>
                <p>
                  <strong>Niveau:</strong> {submission.level}
                </p>
                <p>
                  <strong>Opdracht:</strong> {submission.assignment_type}
                </p>
                <p>
                  <strong>Goed gemaakt:</strong>{' '}
                  {submission.is_correct ? 'Ja' : 'Nee'}
                </p>
                <p>
                  <strong>Gekozen oorzaken:</strong>{' '}
                  {submission.selected_causes?.join(', ') || 'Geen'}
                </p>

                <p style={{ marginTop: '10px' }}>
                  <strong>Open antwoord:</strong>
                </p>
                <div
                  style={{
                    marginTop: '8px',
                    padding: '12px',
                    background: '#f8fafc',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {submission.reflection_answer || 'Geen antwoord ingevuld'}
                </div>

                <p style={{ marginTop: '16px', fontWeight: 700 }}>
                  Feedback docent:
                </p>

                <textarea
                  value={feedbackMap[submission.id] || ''}
                  onChange={(e) =>
                    handleFeedbackChange(submission.id, e.target.value)
                  }
                  placeholder="Typ hier feedback voor de leerling..."
                  style={{
                    width: '100%',
                    minHeight: '120px',
                    marginTop: '8px',
                    padding: '12px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '15px',
                    resize: 'vertical',
                  }}
                />

                <div style={{ marginTop: '12px' }}>
                  <button
                    onClick={() => saveFeedback(submission.id)}
                    disabled={savingId === submission.id}
                    style={{
                      background: '#2563eb',
                      color: 'white',
                      border: 'none',
                      padding: '10px 16px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    {savingId === submission.id
                      ? 'Opslaan...'
                      : 'Feedback opslaan'}
                  </button>
                </div>

                {submission.teacher_feedback && (
                  <div
                    style={{
                      marginTop: '14px',
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      borderRadius: '10px',
                      padding: '12px',
                    }}
                  >
                    <strong>Opgeslagen feedback:</strong>
                    <div style={{ marginTop: '6px', whiteSpace: 'pre-wrap' }}>
                      {submission.teacher_feedback}
                    </div>
                  </div>
                )}

                <p style={{ marginTop: '12px', color: '#64748b' }}>
                  Ingeleverd op:{' '}
                  {new Date(submission.created_at).toLocaleString('nl-NL')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}