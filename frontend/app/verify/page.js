"use client";

import { useState } from "react";
import FileUpload from "../../components/FileUpload";
import StatusMessage from "../../components/StatusMessage";
import { API_URL, downloadBlob } from "../../lib/api";

export default function VerifyPage() {
  const [file, setFile] = useState(null);
  const [signature, setSignature] = useState(null);
  const [publicKey, setPublicKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);

  async function verifySignature(event) {
    event.preventDefault();
    setStatus(null);
    setResult(null);

    if (!file || !signature || !publicKey) {
      setStatus({
        type: "error",
        title: "Missing upload",
        message: "Choose the file, digital signature, and DSA public-key PEM file.",
      });
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("signature", signature);
      form.append("publicKey", publicKey);
      const response = await fetch(`${API_URL}/verify`, { method: "POST", body: form });
      const body = await response.json();
      if (!response.ok) throw new Error(body.detail || "Verification failed.");

      setResult(body);
      setStatus({
        type: body.valid ? "success" : "error",
        title: body.status,
        message: body.message,
      });
    } catch (error) {
      setStatus({ type: "error", title: "Verification could not run", message: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function createTamperedCopy() {
    if (!file) {
      setStatus({ type: "warning", title: "Choose a file first", message: "Upload the original file before creating a modified copy." });
      return;
    }
    if (file.size === 0) {
      setStatus({ type: "warning", title: "Empty file", message: "Choose a file containing at least one byte." });
      return;
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    bytes[0] = bytes[0] === 0 ? 1 : bytes[0] ^ 1;
    const dot = file.name.lastIndexOf(".");
    const modifiedName = dot > 0
      ? `${file.name.slice(0, dot)}-tampered${file.name.slice(dot)}`
      : `${file.name}-tampered`;
    const modifiedBlob = new Blob([bytes], { type: file.type || "application/octet-stream" });

    downloadBlob(modifiedName, modifiedBlob);
    setStatus({
      type: "warning",
      title: "Modified copy created",
      message: "The original file was not changed. Upload the downloaded copy with the old signature and public key.",
    });
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">Step 03</p>
        <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Verify a signature</h1>
      </div>

      <form onSubmit={verifySignature} className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
          <FileUpload label="Original or modified file" file={file} onChange={setFile} helper="The exact file whose integrity is being checked" />
          <FileUpload label="Digital signature" accept=".sig,*/*" file={signature} onChange={setSignature} helper="The downloaded .sig file" />
          <FileUpload label="DSA public key" accept=".pem,.key" file={publicKey} onChange={setPublicKey} helper="The public-key PEM file" />
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Verifying signature..." : "Verify signature"}
          </button>
        </div>

        <section className="space-y-4">
          <StatusMessage {...status} />
          {result && (
            <div className={`rounded-2xl border p-5 ${result.valid ? "border-emerald-400/30 bg-emerald-400/5" : "border-red-400/30 bg-red-400/5"}`}>
              <p className="text-xs uppercase tracking-widest text-slate-500">Verification report</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Filename</dt><dd className="max-w-[65%] truncate text-right text-slate-300">{result.filename}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">File size</dt><dd className="text-slate-300">{result.fileSize} bytes</dd></div>
                <div><dt className="text-slate-500">SHA-256</dt><dd className="mt-1 break-all font-mono text-xs text-cyan-300">{result.sha256}</dd></div>
              </dl>
            </div>
          )}

          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
            <h2 className="text-sm font-bold text-amber-200">Tampering demonstration</h2>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Creates a separate copy by changing one byte. The original file remains untouched.
            </p>
            <button type="button" onClick={createTamperedCopy} className="mt-4 w-full rounded-lg border border-amber-400/30 px-4 py-3 text-sm font-bold text-amber-200 hover:bg-amber-400/10">
              Create modified copy
            </button>
          </div>
        </section>
      </form>
    </main>
  );
}
