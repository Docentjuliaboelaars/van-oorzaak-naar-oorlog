export default function NulmetingPage() {
  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 rounded-3xl bg-white p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
            Nulmeting
          </p>
          <h1 className="mb-4 text-4xl font-bold">Wat weet jij al?</h1>
          <p className="text-lg leading-8 text-stone-700">
            Beantwoord de vragen hieronder. Zo ontdekken we wat jij al weet over
            de oorzaken van de Tweede Wereldoorlog.
          </p>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Vraag 1</h2>
            <p className="mb-4 text-stone-700">
              Welke oorzaak is volgens jou het belangrijkst?
            </p>
            <div className="space-y-3">
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input type="radio" name="vraag1" className="mr-3" />
                De economische crisis
              </label>
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input type="radio" name="vraag1" className="mr-3" />
                De opkomst van Hitler
              </label>
              <label className="block rounded-2xl border border-stone-200 p-4">
                <input type="radio" name="vraag1" className="mr-3" />
                Het Verdrag van Versailles
              </label>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Vraag 2</h2>
            <p className="mb-4 text-stone-700">
              Waarom vind jij deze oorzaak het belangrijkst?
            </p>
            <textarea
              className="min-h-[140px] w-full rounded-2xl border border-stone-300 p-4 outline-none"
              placeholder="Typ hier jouw antwoord..."
            />
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">Vraag 3</h2>
            <p className="mb-4 text-stone-700">
              Welke drie begrippen passen volgens jou het best bij de aanloop
              naar de Tweede Wereldoorlog?
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="rounded-2xl border border-stone-200 p-4">
                <input type="checkbox" className="mr-3" />
                crisis
              </label>
              <label className="rounded-2xl border border-stone-200 p-4">
                <input type="checkbox" className="mr-3" />
                werkloosheid
              </label>
              <label className="rounded-2xl border border-stone-200 p-4">
                <input type="checkbox" className="mr-3" />
                Hitler
              </label>
              <label className="rounded-2xl border border-stone-200 p-4">
                <input type="checkbox" className="mr-3" />
                watersnoodramp
              </label>
              <label className="rounded-2xl border border-stone-200 p-4">
                <input type="checkbox" className="mr-3" />
                Verdrag van Versailles
              </label>
              <label className="rounded-2xl border border-stone-200 p-4">
                <input type="checkbox" className="mr-3" />
                televisie
              </label>
            </div>
          </div>

          <div className="flex gap-4">
            <a
              href="/"
              className="rounded-2xl bg-stone-300 px-5 py-3 font-semibold text-stone-900 transition hover:bg-stone-400"
            >
              Terug naar home
            </a>
            <button className="rounded-2xl bg-amber-700 px-5 py-3 font-semibold text-white transition hover:bg-amber-800">
              Antwoorden opslaan
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}