export default function BegrippenPage() {
  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Titel */}
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-700">
            Begrippenlijst
          </p>
          <h1 className="mb-4 text-4xl font-bold">Belangrijke woorden</h1>
          <p className="text-lg leading-8 text-stone-700">
            Hieronder staan belangrijke woorden die je nodig hebt bij deze les.
            Lees ze goed door. Deze woorden helpen je bij de opdrachten.
          </p>
        </div>

        {/* Uitleg */}
        <div className="rounded-3xl border-l-8 border-green-600 bg-green-50 p-6 shadow-sm">
          <h2 className="mb-2 text-2xl font-bold text-green-900">
            Wat moet je doen?
          </h2>
          <p className="leading-7 text-stone-800">
            Lees de begrippen en de uitleg. Probeer de woorden te begrijpen. Je
            gaat deze woorden gebruiken in de opdrachten.
          </p>
        </div>

        {/* Begrippen */}

        <div className="rounded-3xl bg-white p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-bold text-amber-700">Oorzaak</h2>
            <p className="text-stone-700">Iets waardoor iets anders gebeurt.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-amber-700">Gevolg</h2>
            <p className="text-stone-700">Wat er gebeurt door een oorzaak.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-amber-700">
              Verdrag van Versailles
            </h2>
            <p className="text-stone-700">
              Een afspraak na de Eerste Wereldoorlog. Duitsland kreeg de schuld
              en moest geld betalen en gebied afstaan.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-amber-700">
              Economische crisis
            </h2>
            <p className="text-stone-700">
              Een tijd waarin het slecht gaat met de economie. Veel mensen
              hebben geen werk en geen geld.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-amber-700">Werkloosheid</h2>
            <p className="text-stone-700">Geen werk hebben.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-amber-700">Hitler</h2>
            <p className="text-stone-700">
              Leider van Duitsland. Hij kreeg veel macht en wilde Duitsland
              sterker maken.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-amber-700">Macht</h2>
            <p className="text-stone-700">
              De mogelijkheid om te bepalen wat er gebeurt.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-amber-700">
              Aanval op Polen
            </h2>
            <p className="text-stone-700">
              Duitsland viel Polen aan in 1939. Dit zorgde ervoor dat de Tweede
              Wereldoorlog begon.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
