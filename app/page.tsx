import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-qm-mist">
      <section className="border-b border-qm-line bg-white">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-qm-accent">IOT591U Sprint Week</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-tight text-qm-ink">Project Cost Calculator</h1>
          <div className="mt-8">
            <Link href="/estimate" className="btn-primary px-5 py-3">
              Start estimate
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-6 py-8 md:grid-cols-3">
        <div className="card p-5">
          <h2 className="font-semibold text-qm-ink">1. Name the project</h2>
          <p className="mt-2 text-sm text-slate-600">
            Add the project name and, optionally, a short system description for context.
          </p>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-qm-ink">2. Enter COCOMO inputs</h2>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-qm-ink">3. Review the result</h2>
          <p className="mt-2 text-sm text-slate-600">
            See the size, effort, schedule and cost with every formula and substitution shown.
          </p>
        </div>
      </section>
    </main>
  );
}
