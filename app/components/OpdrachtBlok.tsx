'use client';

import { useState } from 'react';

type OpdrachtBlokProps = {
  titel: string;
  leerdoel: string;
  uitleg: string;
  vraag: string;
  goedeAntwoorden: string[];
  placeholder?: string;
};

export default function OpdrachtBlok({
  titel,
  leerdoel,
  uitleg,
  vraag,
  goedeAntwoorden,
  placeholder = 'Typ hier je antwoord...',
}: OpdrachtBlokProps) {
  const [antwoord, setAntwoord] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isGoed, setIsGoed] = useState<boolean | null>(null);

  function controleerAntwoord() {
    const schoonAntwoord = antwoord.trim().toLowerCase();

    if (!schoonAntwoord) {
      setFeedback('Vul eerst een antwoord in.');
      setIsGoed(false);
      return;
    }

    const isCorrect = goedeAntwoorden.some((optie) =>
      schoonAntwoord.includes(optie.toLowerCase())
    );

    if (isCorrect) {
      setFeedback('Goed gedaan! Dit antwoord klopt.');
      setIsGoed(true);
    } else {
      setFeedback('Nog niet goed. Lees de vraag nog eens en probeer opnieuw.');
      setIsGoed(false);
    }
  }

  return (
    <section
      style={{
        maxWidth: '800px',
        margin: '40px auto',
        padding: '24px',
        border: '2px solid #d1d5db',
        borderRadius: '16px',
        backgroundColor: '#ffffff',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
      }}
    >
      <h2 style={{ fontSize: '28px', marginBottom: '16px' }}>{titel}</h2>

      <div
        style={{
          backgroundColor: '#eef6ff',
          borderLeft: '6px solid #2563eb',
          padding: '16px',
          borderRadius: '12px',
          marginBottom: '20px',
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: '8px' }}>Leerdoel</h3>
        <p style={{ margin: 0, lineHeight: 1.6 }}>{leerdoel}</p>
      </div>

      <div
        style={{
          backgroundColor: '#f9fafb',
          borderLeft: '6px solid #10b981',
          padding: '16px',
          borderRadius: '12px',
          marginBottom: '20px',
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: '8px' }}>Wat moet je doen?</h3>
        <p style={{ margin: 0, lineHeight: 1.6 }}>{uitleg}</p>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <p style={{ fontWeight: 600, marginBottom: '8px' }}>{vraag}</p>

        <input
          type="text"
          value={antwoord}
          onChange={(e) => setAntwoord(e.target.value)}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '16px',
            borderRadius: '10px',
            border: '1px solid #cbd5e1',
            marginBottom: '12px',
            boxSizing: 'border-box',
          }}
        />

        <button
          onClick={controleerAntwoord}
          style={{
            padding: '12px 18px',
            fontSize: '16px',
            borderRadius: '10px',
            border: 'none',
            backgroundColor: '#1d4ed8',
            color: 'white',
            cursor: 'pointer',
          }}
        >
          Controleer antwoord
        </button>
      </div>

      {feedback && (
        <div
          style={{
            marginTop: '16px',
            padding: '14px',
            borderRadius: '12px',
            backgroundColor: isGoed ? '#dcfce7' : '#fee2e2',
            color: isGoed ? '#166534' : '#991b1b',
            fontWeight: 500,
          }}
        >
          {feedback}
        </div>
      )}
    </section>
  );
}
