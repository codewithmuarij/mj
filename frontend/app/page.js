import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="mb-5 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
            Cryptographic integrity console
          </div>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Software Digital Signing and <span className="text-cyan-300">Verification</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
            Generate DSA keys, sign software file bytes with SHA-256, and verify whether files have remained unchanged.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/sign" className="rounded-lg bg-cyan-400 px-5 py-3 text-center text-sm font-bold text-slate-950 transition hover:bg-cyan-300">
              Sign a file
            </Link>
            <Link href="/verify" className="rounded-lg border border-slate-700 bg-slate-900 px-5 py-3 text-center text-sm font-bold text-white transition hover:border-slate-500">
              Verify signature
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-2xl shadow-cyan-950/20">
          <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4">
            <p className="text-sm font-semibold text-white">Signature workflow</p>
            <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-300">DSA-2048</span>
          </div>
          <div className="space-y-3">
            {[
              ["01", "Generate", "Create an encrypted private key and public key"],
              ["02", "Sign", "Hash file bytes and sign with SHA-256"],
              ["03", "Verify", "Check file, signature, and public key together"],
            ].map(([number, title, description]) => (
              <div key={number} className="flex gap-4 rounded-xl border border-slate-800/70 bg-slate-950/50 p-4">
                <span className="font-mono text-xs text-cyan-400">{number}</span>
                <div>
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {[
          ["Hashing", "SHA-256 creates a fixed-size fingerprint of the exact uploaded file bytes."],
          ["Signing", "The private key signs the hash-derived data, producing a separate signature file."],
          ["Integrity", "Changing even one byte can make verification fail with the original signature."],
        ].map(([title, description]) => (
          <article key={title} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            <h2 className="text-lg font-bold text-white">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">{description}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
