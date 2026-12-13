import { ServerStatus } from './server-status';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl p-10">
      <h1 className="text-2xl font-semibold">FactoryBusiness</h1>
      <p className="mt-2 text-neutral-600">Squelette du dashboard.</p>
      <section className="mt-8 rounded-lg border border-neutral-200 bg-white p-5">
        <h2 className="text-sm font-medium uppercase tracking-wide text-neutral-500">État</h2>
        <div className="mt-2">
          <ServerStatus />
        </div>
      </section>
    </main>
  );
}
