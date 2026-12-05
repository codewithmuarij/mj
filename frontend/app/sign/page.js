"use client";

import { useState } from "react";
import FileUpload from "../../components/FileUpload";
import StatusMessage from "../../components/StatusMessage";
import { API_URL, downloadBlob } from "../../lib/api";

export default function SignPage() {
  const [file, setFile] = useState(null);
  const [privateKey, setPrivateKey] = useState(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [signature, setSignature] = useState(null);
  const [details, setDetails] = useState(null);

  async function signFile(event) {
    event.preventDefault();
    setStatus(null);
    setSignature(null);
    setDetails(null);
    if (!file || !privateKey) {
      setStatus({ type: "error", title: "Missing upload", message: "Choose both a file and a private-key PEM file." });
      return;
    }
    if (!password) {
      setStatus({ type: "error", title: "Password required", message: "Enter the password used to encrypt the private key." });
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("privateKey", privateKey);
      form.append("password", password);
      const response = await fetch(`${API_URL}/sign`, { method: "POST", body: form });
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.detail || "Signing failed.");
      }
      const blob = await response.blob();
      setSignature({ blob, filename: `${file.name}.sig` });
      setDetails({
        size: file.size,
        sha256: response.headers.get("x-sha256"),
        algorithm: "DSA",
        hash: "SHA-256",
      });
      setStatus({ type: "success", title: "Signing complete", message: "The signature was created from the actual uploaded file bytes." });
      setPassword("");
    } catch (error) {
      setStatus({ type: "error", title: "Signing failed", message: error.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">Step 02</p>
        <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Sign a file</h1>
      </div>
      <form onSubmit={signFile} className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
          <FileUpload label="Software file" file={file} onChange={setFile} helper="Any file type, up to 10 MB" />
          <FileUpload label="Encrypted private key" accept=".pem,.key" file={privateKey} onChange={setPrivateKey} helper="Private-key PEM file" />
          <div>
            <label htmlFor="sign-password" className="mb-2 block text-sm font-semibold text-slate-200">Private-key password</label>
            <input
              id="sign-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
            />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Signing file..." : "Sign file"}
          </button>
        </div>

        <section className="space-y-4">
          <StatusMessage {...status} />
          {details && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
              <h2 className="text-sm font-bold text-white">Signing details</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Filename</dt><dd className="max-w-[65%] truncate text-right font-mono text-slate-300">{file?.name}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">File size</dt><dd className="text-slate-300">{details.size} bytes</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Hash</dt><dd className="text-slate-300">{details.hash}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Signature</dt><dd className="text-slate-300">{details.algorithm}</dd></div>
                {details.sha256 && <div><dt className="text-slate-500">SHA-256</dt><dd className="mt-1 break-all font-mono text-xs text-cyan-300">{details.sha256}</dd></div>}
              </dl>
              {signature && (
                <button type="button" onClick={() => downloadBlob(signature.filename, signature.blob)} className="mt-5 w-full rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-4 py-3 text-sm font-bold text-cyan-200">
                  Download signature
                </button>
              )}
            </div>
          )}
        </section>
      </form>
    </main>
  );
}
