"use client";

import { useState } from "react";
import StatusMessage from "../../components/StatusMessage";
import { API_URL, downloadText } from "../../lib/api";

export default function KeysPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [keys, setKeys] = useState(null);

  async function generateKeys(event) {
    event.preventDefault();
    setStatus(null);
    setKeys(null);
    if (password.length < 8) {
      setStatus({ type: "error", title: "Password too short", message: "Use at least 8 characters." });
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append("password", password);
      const response = await fetch(`${API_URL}/generate-keys`, { method: "POST", body: form });
      const body = await response.json();
      if (!response.ok) throw new Error(body.detail || "Key generation failed.");
      setKeys(body);
      setStatus({
        type: "success",
        title: "DSA key pair generated",
        message: "Download and securely store the encrypted private key. Keep the public key for verification.",
      });
      setPassword("");
    } catch (error) {
      setStatus({ type: "error", title: "Generation failed", message: error.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">Step 01</p>
        <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Generate DSA key pair</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          The private key is exported as encrypted PKCS#8 PEM. The public key is exported as SubjectPublicKeyInfo PEM.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <form onSubmit={generateKeys} className="h-fit rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
          <label htmlFor="password" className="block text-sm font-semibold text-slate-200">Private-key password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400"
          />
          <p className="mt-2 text-xs text-slate-500">This password encrypts the private key on your device download.</p>
          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-lg bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Generating 2048-bit key pair..." : "Generate key pair"}
          </button>
        </form>

        <section className="space-y-4">
          <StatusMessage {...status} />
          {keys ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3 border-b border-slate-800 pb-5 text-sm">
                <div><p className="text-slate-500">Algorithm</p><p className="mt-1 font-bold text-white">{keys.algorithm}</p></div>
                <div><p className="text-slate-500">Key size</p><p className="mt-1 font-bold text-white">{keys.keySize} bits</p></div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => downloadText(keys.privateKeyFilename, keys.privateKeyPem, "application/x-pem-file")}
                  className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm font-bold text-amber-200 hover:bg-amber-400/15"
                >
                  Download private key
                </button>
                <button
                  type="button"
                  onClick={() => downloadText(keys.publicKeyFilename, keys.publicKeyPem, "application/x-pem-file")}
                  className="rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-4 py-3 text-sm font-bold text-cyan-200 hover:bg-cyan-400/15"
                >
                  Download public key
                </button>
              </div>
              <p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs leading-5 text-red-200">
                Never share or upload the private key to another person. The project does not store it or your password.
              </p>
            </div>
          ) : (
            <div className="grid min-h-48 place-items-center rounded-2xl border border-dashed border-slate-800 text-center">
              <div>
                <p className="text-sm font-semibold text-slate-300">No key pair generated</p>
                <p className="mt-1 text-xs text-slate-500">Your generated downloads will appear here.</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
