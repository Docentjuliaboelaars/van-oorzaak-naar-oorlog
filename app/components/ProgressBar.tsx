'use client';

type Props = {
  currentStep: number;
};

const steps = ['Nulmeting', 'Oefenen', 'Samenwerken', 'Exit ticket'];

export default function ProgressBar({ currentStep }: Props) {
  return (
    <div className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-bold text-stone-900">Jouw voortgang</h2>

      <div className="grid gap-4 md:grid-cols-4">
        {steps.map((step, index) => {
          const stepNumber = index + 1;

          const isDone = currentStep > stepNumber;
          const isCurrent = currentStep === stepNumber;
          const isUpcoming = currentStep < stepNumber;

          return (
            <div
              key={step}
              className={`rounded-2xl border p-4 text-center ${
                isDone
                  ? 'border-green-300 bg-green-50'
                  : isCurrent
                  ? 'border-amber-400 bg-amber-50'
                  : 'border-stone-200 bg-stone-50'
              }`}
            >
              <p className="text-sm font-semibold uppercase tracking-wide text-stone-500">
                Stap {stepNumber}
              </p>

              <p className="mt-2 text-base font-bold text-stone-900">{step}</p>

              <p className="mt-3 text-2xl">
                {isDone ? '✅' : isCurrent ? '🔄' : '⏳'}
              </p>

              <p className="mt-2 text-sm text-stone-600">
                {isDone
                  ? 'Afgerond'
                  : isCurrent
                  ? 'Hier ben je nu'
                  : 'Komt nog'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
