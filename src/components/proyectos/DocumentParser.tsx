"use client";

import { useState, useRef } from "react";
import { Upload, FileText, X, Loader2, Copy, Check } from "lucide-react";

const ACCEPTED = ".pdf,.docx,.txt,.md,.markdown,.html,.htm";

type ParseResult = {
  markdown: string;
  filename: string;
  size: number;
  type: string;
};

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

export function DocumentParser() {
  const [result, setResult] = useState<ParseResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    setResult(null);
    setLoading(true);
    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch("/api/documentos/parse", { method: "POST", body });
      const data = await res.json() as ParseResult & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Error al procesar");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  async function copyToClipboard() {
    if (!result?.markdown) return;
    await navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <div
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onClick={() => !loading && inputRef.current?.click()}
        className={[
          "border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center gap-3 transition-colors",
          loading ? "cursor-wait" : "cursor-pointer",
          dragging
            ? "border-[#3B82F6] bg-[#EFF6FF]"
            : "border-[#E2E8F0] hover:border-[#3B82F6] hover:bg-[#EFF6FF]",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="hidden"
          onChange={onInputChange}
          disabled={loading}
        />
        {loading ? (
          <>
            <Loader2 className="w-8 h-8 text-[#3B82F6] animate-spin" />
            <p className="text-sm text-[#64748B]">Procesando documento…</p>
          </>
        ) : (
          <>
            <Upload className="w-8 h-8 text-[#64748B]" />
            <div className="text-center">
              <p className="text-sm font-medium text-[#0F172A]">
                Arrastrá o hacé clic para subir
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                PDF · DOCX · TXT · MD · HTML — máx. 10 MB
              </p>
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-[#FEF2F2] border border-red-100 rounded-lg px-4 py-3 text-sm text-red-700">
          <X className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[#1E40AF] shrink-0" />
              <span className="text-sm font-medium text-[#0F172A] truncate">
                {result.filename}
              </span>
              <span className="text-xs text-[#64748B] shrink-0">{fmtSize(result.size)}</span>
            </div>
            <div className="flex items-center gap-1 ml-2 shrink-0">
              <button
                onClick={copyToClipboard}
                title="Copiar markdown"
                className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] transition-colors"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                onClick={() => setResult(null)}
                title="Cerrar"
                className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {result.markdown ? (
            <pre className="p-4 text-xs leading-relaxed text-[#0F172A] overflow-auto max-h-[60vh] font-mono whitespace-pre-wrap">
              {result.markdown}
            </pre>
          ) : (
            <p className="px-4 py-8 text-sm text-[#64748B] italic text-center">
              El documento no contiene texto extraíble.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
