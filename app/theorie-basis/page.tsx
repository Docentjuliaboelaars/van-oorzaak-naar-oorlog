export default function TheorieBasisPage() {
  return (
    <main className="min-h-screen bg-stone-100 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Titel */}
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="mb-4 text-4xl font-bold">
            Oorzaken van de Tweede Wereldoorlog
          </h1>
          <p className="text-lg text-stone-700">
            Je leert hoe verschillende gebeurtenissen samen hebben geleid tot de
            Tweede Wereldoorlog.
          </p>
        </div>

        {/* 1 Versailles */}
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-2xl font-bold">
            1. Het Verdrag van Versailles
          </h2>

          <img
            src="/basis-theorie/versailles.jpg"
            alt="Ondertekening van het Verdrag van Versailles"
            className="mb-2 w-full rounded-2xl object-cover"
          />

          <p className="mb-4 text-sm italic text-stone-500">
            Op deze afbeelding zie je de ondertekening van het Verdrag van
            Versailles. De leiders bepaalden welke straffen Duitsland kreeg.
          </p>

          <p className="leading-7 text-stone-700">
            Na de Eerste Wereldoorlog kreeg Duitsland de schuld van de oorlog.
            Duitsland moest veel geld betalen, verloor gebieden en mocht nog
            maar een klein leger hebben. Veel Duitsers vonden dit oneerlijk.
            Daardoor ontstond er veel boosheid en ontevredenheid in Duitsland.
            Die onvrede bleef lang bestaan en maakte het makkelijker voor
            leiders om te zeggen dat Duitsland weer sterk moest worden.
          </p>
        </div>

        {/* 2 Crisis */}
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-2xl font-bold">2. De economische crisis</h2>

          <img
            src="/basis-theorie/crisis.jpg"
            alt="Mensen zonder werk tijdens de crisis"
            className="mb-2 w-full rounded-2xl object-cover"
          />

          <p className="mb-4 text-sm italic text-stone-500">
            Op deze afbeelding zie je mensen die wachten op eten. Veel mensen
            hadden geen werk en geen geld.
          </p>

          <p className="leading-7 text-stone-700">
            In de jaren 30 ging het economisch slecht. Veel bedrijven gingen
            failliet en veel mensen verloren hun baan. Daardoor hadden gezinnen
            minder geld en leefden veel mensen in armoede. In zo’n moeilijke
            tijd gingen mensen op zoek naar iemand die beloofde de problemen op
            te lossen. Daardoor kregen nieuwe politieke partijen meer steun.
          </p>
        </div>

        {/* 3 Hitler */}
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-2xl font-bold">3. De opkomst van Hitler</h2>

          <img
            src="/basis-theorie/hitler.jpg"
            alt="Hitler tijdens een toespraak"
            className="mb-2 w-full rounded-2xl object-cover"
          />

          <p className="mb-4 text-sm italic text-stone-500">
            Op deze afbeelding zie je Hitler tijdens een toespraak. Hij
            probeerde mensen te overtuigen om hem te steunen.
          </p>

          <p className="leading-7 text-stone-700">
            Hitler beloofde Duitsland weer sterk te maken. Hij zei dat hij werk,
            orde en trots zou terugbrengen. Veel mensen gingen hem steunen,
            vooral omdat zij ontevreden en onzeker waren. Hitler kreeg steeds
            meer macht en bepaalde steeds meer alleen. Daarna begon hij plannen
            te maken voor oorlog en het veroveren van andere gebieden.
          </p>
        </div>

        {/* Belangrijk */}
        <div className="rounded-3xl border-l-8 border-amber-600 bg-amber-50 p-6 shadow-sm">
          <h2 className="mb-3 text-2xl font-bold">
            Belangrijk om te onthouden
          </h2>

          <p className="leading-7 text-stone-800">
            Deze oorzaken hangen met elkaar samen. Eerst zorgde het Verdrag van
            Versailles voor boosheid en ontevredenheid in Duitsland. Daarna
            maakte de economische crisis de problemen nog groter. Hierdoor
            steunden meer mensen Hitler. Zo groeide zijn macht en kwam de oorlog
            steeds dichterbij.
          </p>
        </div>
      </div>
    </main>
  );
}
