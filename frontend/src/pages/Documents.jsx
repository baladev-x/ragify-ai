
import { useMemo, useState } from "react";

import {
  FileText,
  Search,
  Trash2,
  Files,
  HardDrive,
  Clock,
  X,
  FilePlus2,
} from "lucide-react";

function Documents() {
  // Temporary demo data - backend integration later
  const [documents, setDocuments] = useState([
    {
      id: 1,
      name: "Machine_Learning_Notes.pdf",
      size: 2.4,
      uploadedAt: "2026-12-20T10:30:00",
    },
    {
      id: 2,
      name: "Deep_Learning_Research.pdf",
      size: 4.8,
      uploadedAt: "2026-12-22T14:15:00",
    },
    {
      id: 3,
      name: "RAG_Architecture.pdf",
      size: 1.6,
      uploadedAt: "2026-12-25T09:45:00",
    },
  ]);

  const [search, setSearch] = useState("");

  // Search documents
  const filteredDocuments = useMemo(() => {
    return documents.filter((document) =>
      document.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [documents, search]);

  // Delete document
  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (confirmed) {
      setDocuments((previous) =>
        previous.filter((document) => document.id !== id)
      );
    }
  };

  // Format file size
  const formatSize = (size) => {
    return `${size.toFixed(1)} MB`;
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const totalSize = documents.reduce(
    (total, document) => total + document.size,
    0
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto bg-slate-50 dark:bg-[#0B1220]">

      {/* PAGE HEADER */}
      <div className="border-b border-slate-200 px-6 py-6 dark:border-white/10 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
              <Files size={14} />
              Knowledge Base
              <span>/</span>
              <span className="text-indigo-600 dark:text-indigo-400">
                Documents
              </span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Documents
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage and organize your uploaded PDF documents.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 dark:border-indigo-500/20 dark:bg-indigo-500/10">
            <FilePlus2
              size={19}
              className="text-indigo-600 dark:text-indigo-400"
            />

            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              PDF Library
            </span>
          </div>

        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-7 md:px-8">

        {/* STATISTICS */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111D30]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Documents
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {documents.length}
                </h2>
              </div>

              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                <Files size={22} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111D30]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Storage
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {totalSize.toFixed(1)} MB
                </h2>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                <HardDrive size={22} />
              </div>
            </div>
          </div>

        </div>

        {/* DOCUMENT LIST HEADER */}
        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Your Documents
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {documents.length} documents in your library
            </p>
          </div>

          {/* SEARCH */}
          <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#111D30] sm:w-72">
            <Search size={16} className="shrink-0 text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search documents..."
              className="min-w-0 flex-1 bg-transparent py-3 text-xs text-slate-700 outline-none placeholder:text-slate-400 dark:text-white"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                title="Clear search"
              >
                <X size={15} className="text-slate-400" />
              </button>
            )}
          </div>

        </div>

        {/* DOCUMENT TABLE */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111D30]">

          {/* TABLE HEADER */}
          <div className="hidden grid-cols-12 gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-white/10 dark:bg-white/[0.02] md:grid">

            <div className="col-span-6">
              Document Name
            </div>

            <div className="col-span-2">
              File Size
            </div>

            <div className="col-span-3">
              Uploaded Date
            </div>

            <div className="col-span-1 text-right">
              Action
            </div>

          </div>

          {/* DOCUMENT ROWS */}
          {filteredDocuments.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-white/5">

              {filteredDocuments.map((document) => (
                <div
                  key={document.id}
                  className="grid grid-cols-1 gap-3 px-5 py-4 transition hover:bg-slate-50 dark:hover:bg-white/[0.02] md:grid-cols-12 md:items-center md:gap-4"
                >

                  {/* DOCUMENT NAME */}
                  <div className="flex min-w-0 items-center gap-3 md:col-span-6">

                    <div className="shrink-0 rounded-lg bg-red-50 p-2.5 text-red-500 dark:bg-red-500/10">
                      <FileText size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {document.name}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-400">
                        PDF Document
                      </p>
                    </div>

                  </div>

                  {/* FILE SIZE */}
                  <div className="flex items-center justify-between md:col-span-2 md:block">
                    <span className="text-[10px] text-slate-400 md:hidden">
                      File Size
                    </span>

                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      {formatSize(document.size)}
                    </span>
                  </div>

                  {/* UPLOAD DATE */}
                  <div className="flex items-center justify-between md:col-span-3 md:block">
                    <span className="text-[10px] text-slate-400 md:hidden">
                      Uploaded
                    </span>

                    <span className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                      <Clock size={13} className="hidden md:block" />
                      {formatDate(document.uploadedAt)}
                    </span>
                  </div>

                  {/* DELETE */}
                  <div className="flex items-center justify-end md:col-span-1">

                    <button
                      type="button"
                      onClick={() => handleDelete(document.id)}
                      title="Delete document"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>

                </div>
              ))}

            </div>
          ) : (
            /* EMPTY STATE */
            <div className="px-5 py-16 text-center">

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5">
                <FileText size={30} />
              </div>

              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {documents.length === 0
                  ? "No documents yet"
                  : "No matching documents"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
                {documents.length === 0
                  ? "Upload a PDF from the Chat page to start building your knowledge base."
                  : "Try searching with a different document name."}
              </p>

            </div>
          )}

        </div>

        {/* INFO */}
        <p className="mt-4 text-[11px] text-slate-400">
          <Clock size={12} className="mr-1 inline" />
          Document management is currently using temporary frontend data.
        </p>

      </div>
    </div>
  );
}

export default Documents;
