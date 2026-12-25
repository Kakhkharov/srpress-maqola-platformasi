"use client";

import { useId, useRef, useState } from "react";
import type { CitationFormat } from "@/lib/citation";

interface CiteDialogProps {
  citations: Record<CitationFormat, string>;
  fileName: string;
  labels: {
    open: string;
    title: string;
    format: string;
    copy: string;
    copied: string;
    downloadRis: string;
    downloadBib: string;
    close: string;
  };
}

const formats: { id: CitationFormat; label: string }[] = [
  { id: "apa", label: "APA" },
  { id: "mla", label: "MLA" },
  { id: "bibtex", label: "BibTeX" },
  { id: "ris", label: "RIS" },
];

function download(text: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** "Cite" button and modal (native <dialog>: focus trap, Escape and backdrop handled by it). */
export function CiteDialog({ citations, fileName, labels }: CiteDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [format, setFormat] = useState<CitationFormat>("apa");
  const [copied, setCopied] = useState(false);
  const titleId = useId();

  async function copy() {
    await navigator.clipboard.writeText(citations[format]);
    setCopied(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setCopied(false);
          dialog.current?.showModal();
        }}
        className="flex h-10 w-full items-center justify-center rounded-pill bg-navy text-base text-surface hover:brightness-125"
      >
        {labels.open}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
        className="m-auto w-full max-w-(--main-column) rounded-card bg-surface p-0 text-text backdrop:bg-banner-shade"
      >
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id={titleId} className="text-article-h font-medium">
              {labels.title}
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} className="btn">
              {labels.close}
            </button>
          </div>
          <fieldset className="flex flex-wrap gap-4">
            <legend className="sr-only">{labels.format}</legend>
            {formats.map((item) => (
              <label key={item.id} className="flex items-center gap-1.5 text-button">
                <input
                  type="radio"
                  name="citation-format"
                  value={item.id}
                  checked={format === item.id}
                  onChange={() => {
                    setFormat(item.id);
                    setCopied(false);
                  }}
                />
                {item.label}
              </label>
            ))}
          </fieldset>
          <pre
            data-testid="citation-text"
            className="max-h-60 overflow-auto rounded-control bg-surface-muted p-4 text-meta whitespace-pre-wrap"
          >
            {citations[format]}
          </pre>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={copy} className="btn">
              {copied ? labels.copied : labels.copy}
            </button>
            <button
              type="button"
              onClick={() =>
                download(citations.ris, `${fileName}.ris`, "application/x-research-info-systems")
              }
              className="btn"
            >
              {labels.downloadRis}
            </button>
            <button
              type="button"
              onClick={() => download(citations.bibtex, `${fileName}.bib`, "application/x-bibtex")}
              className="btn"
            >
              {labels.downloadBib}
            </button>
          </div>
          <p aria-live="polite" className="sr-only">
            {copied ? labels.copied : ""}
          </p>
        </div>
      </dialog>
    </>
  );
}
