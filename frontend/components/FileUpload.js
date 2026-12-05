"use client";

import { useRef, useState } from "react";

export default function FileUpload({ label, accept, file, onChange, helper }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function selectFiles(files) {
    if (files?.[0]) onChange(files[0]);
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-200">{label}</label>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") inputRef.current?.click();
        }}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          selectFiles(event.dataTransfer.files);
        }}
        className={`cursor-pointer rounded-xl border border-dashed p-5 transition ${
          dragging
            ? "border-cyan-400 bg-cyan-400/10"
            : "border-slate-700 bg-slate-950/40 hover:border-slate-500"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(event) => selectFiles(event.target.files)}
        />
        {file ? (
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate font-mono text-sm text-cyan-300">{file.name}</p>
              <p className="mt-1 text-xs text-slate-500">
                {(file.size / 1024).toFixed(file.size > 10240 ? 1 : 2)} KB
              </p>
            </div>
            <span className="rounded-md bg-emerald-400/10 px-2 py-1 text-xs font-bold text-emerald-300">READY</span>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-sm font-medium text-slate-300">Drop file here or browse</p>
            {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
