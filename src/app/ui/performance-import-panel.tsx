"use client";

import { importPerformanceExports } from "@/app/lib/google/export-actions";
import { useToast } from "@/components/ui/toast";
import { CircleNotch, UploadSimple } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

export default function PerformanceImportPanel({
  importedAt,
  pageCount,
  queryCount,
}: {
  importedAt: string | null;
  pageCount: number;
  queryCount: number;
}) {
  const { toast } = useToast();
  const router = useRouter();
  const [pagesCsv, setPagesCsv] = useState("");
  const [queriesCsv, setQueriesCsv] = useState("");
  const [pagesName, setPagesName] = useState("");
  const [queriesName, setQueriesName] = useState("");
  const [isImporting, startImport] = useTransition();
  const pagesInput = useRef<HTMLInputElement>(null);
  const queriesInput = useRef<HTMLInputElement>(null);

  const handleFile = async (
    file: File | undefined,
    setCsv: (value: string) => void,
    setName: (value: string) => void,
  ) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast({
        variant: "error",
        label: "Unsupported file",
        title: "Choose the CSV files from the Search Console export.",
      });
      return;
    }

    setCsv(await file.text());
    setName(file.name);
  };

  const handleImport = () => {
    startImport(async () => {
      const result = await importPerformanceExports({
        pagesCsv,
        queriesCsv,
      });

      if (!result.ok) {
        toast({
          variant: "error",
          label: "Import failed",
          title: result.error,
        });
        return;
      }

      toast({
        variant: "success",
        label: "Performance export imported",
        title: `${result.pages} pages and ${result.queries} queries added to the next analysis.`,
      });

      setPagesCsv("");
      setQueriesCsv("");
      setPagesName("");
      setQueriesName("");
      if (pagesInput.current) pagesInput.current.value = "";
      if (queriesInput.current) queriesInput.current.value = "";
      router.refresh();
    });
  };

  const canImport = Boolean(pagesCsv.trim() || queriesCsv.trim());

  return (
    <section className="panel">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="title text-2xl text-ink">
            Official performance export
          </h2>
          <p className="mt-1 max-w-prose text-[0.9375rem] text-ink-muted">
            Import Pages.csv and Queries.csv from the Search Console performance
            export. The next analysis receives the longer-range pages and queries
            alongside the live API data.
          </p>
          <p className="mt-2 text-sm text-ink-faint">
            {importedAt
              ? `Imported ${importedAt.slice(0, 16).replace("T", " ")} UTC, ${pageCount} pages and ${queryCount} queries`
              : "No export imported"}
          </p>
        </div>
      </header>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <label className="well block text-ink-muted text-[0.9375rem]">
          <span className="label">Pages.csv</span>
          <input
            ref={pagesInput}
            type="file"
            accept=".csv,text/csv"
            onChange={(event) =>
              void handleFile(
                event.target.files?.[0],
                setPagesCsv,
                setPagesName,
              )
            }
            className="mt-2 block w-full text-[0.9375rem] text-ink-muted file:mr-3 file:rounded file:border file:border-rule file:bg-panel file:px-3 file:py-1.5 file:text-[0.9375rem] file:text-ink"
          />
          <span className="mt-2 block text-sm text-ink-faint">
            {pagesName || "Top pages export"}
          </span>
        </label>

        <label className="well block text-ink-muted text-[0.9375rem]">
          <span className="label">Queries.csv</span>
          <input
            ref={queriesInput}
            type="file"
            accept=".csv,text/csv"
            onChange={(event) =>
              void handleFile(
                event.target.files?.[0],
                setQueriesCsv,
                setQueriesName,
              )
            }
            className="mt-2 block w-full text-[0.9375rem] text-ink-muted file:mr-3 file:rounded file:border file:border-rule file:bg-panel file:px-3 file:py-1.5 file:text-[0.9375rem] file:text-ink"
          />
          <span className="mt-2 block text-sm text-ink-faint">
            {queriesName || "Top queries export"}
          </span>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleImport}
          disabled={isImporting || !canImport}
          className="btn btn-primary"
        >
          {isImporting ? (
            <CircleNotch size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <UploadSimple size={14} aria-hidden="true" />
          )}
          <span>{isImporting ? "Importing..." : "Import export"}</span>
        </button>
        <p className="text-[0.9375rem] text-ink-muted">
          Re-import after downloading a fresh export from Google.
        </p>
      </div>
    </section>
  );
}
