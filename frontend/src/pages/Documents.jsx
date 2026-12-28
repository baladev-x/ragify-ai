
import { useEffect, useMemo, useRef, useState } from "react";

import {
  FileText,
  Search,
  Trash2,
  Files,
  HardDrive,
  Clock,
  X,
  FilePlus2,
  RefreshCw,
  Database,
  UploadCloud,
  FolderOpen,
} from "lucide-react";

import {
  getDocuments,
  deleteDocument,
  uploadPDF,
} from "../services/api";

function Documents() {
  const fileInputRef = useRef(null);

  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch documents
  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDocuments();

      setDocuments(data.documents || []);
    } catch (err) {
      console.error("Documents fetch error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load documents. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Validate PDF
  const isValidPDF = (file) => {
    if (!file) return false;

    const isPDF =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPDF) {
      setError("Only PDF files are allowed.");
      setSuccess("");
      return false;
    }

    if (file.size === 0) {
      setError("The selected PDF file is empty.");
      setSuccess("");
      return false;
    }

    return true;
  };

  // Upload PDF
  const handleUpload = async (file) => {
    if (!file || uploading) return;

    setError("");
    setSuccess("");

    if (!isValidPDF(file)) return;

    try {
      setUploading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append("file", file);

      await uploadPDF(formData, (progressEvent) => {
        if (progressEvent.total) {
          const percentage = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );

          setUploadProgress(percentage);
        }
      });

      setUploadProgress(100);
      setSuccess(`"${file.name}" uploaded successfully.`);

      // Refresh document list after successful upload
      await fetchDocuments();

    } catch (err) {
      console.error("PDF upload error:", err);

      setError(
        err.response?.data?.detail ||
          "PDF upload failed. Please try again."
      );
    } finally {
      setUploading(false);
      setUploadProgress(0);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // File input
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      handleUpload(file);
    }

    event.target.value = "";
  };

  // Drag and drop
  const handleDragOver = (event) => {
    event.preventDefault();

    if (!uploading) {
      setDragActive(true);
    }
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);

    if (uploading) return;

    const file = event.dataTransfer.files?.[0];

    if (file) {
      handleUpload(file);
    }
  };

  // Search documents
  const filteredDocuments = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return documents.filter((document) =>
      (document.filename || "").toLowerCase().includes(searchTerm)
    );
  }, [documents, search]);

  // Delete document
  const handleDelete = async (document) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${document.filename}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(document.document_id);
      setError("");
      setSuccess("");

      await deleteDocument(document.document_id);

      setDocuments((previous) =>
        previous.filter(
          (item) => item.document_id !== document.document_id
        )
      );

      setSuccess("Document deleted successfully.");
    } catch (err) {
      console.error("Document deletion error:", err);

      setError(
        err.response?.data?.detail ||
          "Failed to delete document."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Format file size
  const formatSize = (bytes) => {
    if (!bytes) return "0 MB";

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Format upload date
  const formatDate = (date) => {
    if (!date) return "Unknown";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Statistics
  const totalSize = documents.reduce(
    (total, document) =>
      total + (document.file_size || 0),
    0
  );

  const totalChunks = documents.reduce(
    (total, document) =>
      total + (document.chunk_count || 0),
    0
  );

  const readyDocuments = documents.filter(
    (document) => document.status === "ready"
  ).length;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto bg-slate-50 dark:bg-[#0B0B0F]">

      {/* HEADER */}
      <div className="border-b border-slate-200 px-6 py-6 dark:border-[#2A2A32] md:px-8">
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
              Manage your uploaded PDF documents.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDocuments}
            disabled={loading || uploading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-[#2A2A32] dark:bg-[#17171C] dark:text-slate-300 dark:hover:bg-[#222229]"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-7 md:px-8">

        {/* ALERTS */}
        {error && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* PDF UPLOAD */}
        <div className="mb-7">
          <div className="mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Upload Documents
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Add PDF files to your personal knowledge base.
            </p>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-7 text-center transition sm:p-10 ${
              dragActive
                ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                : "border-slate-300 bg-white dark:border-[#2A2A32] dark:bg-[#17171C]"
            } ${uploading ? "pointer-events-none opacity-70" : ""}`}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              {uploading ? (
                <RefreshCw size={27} className="animate-spin" />
              ) : (
                <UploadCloud size={28} />
              )}
            </div>

            <h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-white">
              {uploading
                ? "Uploading your document..."
                : dragActive
                  ? "Drop your PDF here"
                  : "Drag and drop your PDF here"}
            </h3>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {uploading
                ? "Please wait while your document is processed."
                : "Or choose a PDF file from your computer."}
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
              disabled={uploading}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FolderOpen size={16} />
              Browse Files
            </button>

            <p className="mt-4 text-[10px] text-slate-400">
              Supported format: PDF
            </p>

            {/* UPLOAD PROGRESS */}
            {uploading && (
              <div className="mx-auto mt-6 max-w-md">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    Upload progress
                  </span>

                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    {uploadProgress}%
                  </span>
                </div>

                <div
                  className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-[#2A2A32]"
                  role="progressbar"
                  aria-valuenow={uploadProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* STATISTICS */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {/* DOCUMENT COUNT */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2A32] dark:bg-[#17171C]">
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

          {/* STORAGE */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2A32] dark:bg-[#17171C]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Storage
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {formatSize(totalSize)}
                </h2>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                <HardDrive size={22} />
              </div>
            </div>
          </div>

          {/* TOTAL CHUNKS */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2A32] dark:bg-[#17171C]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Chunks
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {totalChunks}
                </h2>
              </div>

              <div className="rounded-xl bg-purple-50 p-3 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
                <Database size={22} />
              </div>
            </div>
          </div>

          {/* READY DOCUMENTS */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2A32] dark:bg-[#17171C]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Ready Documents
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {readyDocuments}
                </h2>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                <FilePlus2 size={22} />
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
              {filteredDocuments.length} documents in your library
            </p>
          </div>

          {/* SEARCH */}
          <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 dark:border-[#2A2A32] dark:bg-[#17171C] sm:w-72">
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
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-[#2A2A32] dark:bg-[#17171C]">

          <div className="hidden grid-cols-12 gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-[#2A2A32] dark:bg-[#101014] md:grid">
            <div className="col-span-4">Document Name</div>
            <div className="col-span-2">File Size</div>
            <div className="col-span-2">Chunks</div>
            <div className="col-span-2">Uploaded Date</div>
            <div className="col-span-1">Status</div>
            <div className="col-span-1 text-right">Action</div>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="px-5 py-16 text-center">
              <RefreshCw
                size={25}
                className="mx-auto animate-spin text-indigo-500"
              />

              <p className="mt-3 text-xs text-slate-500">
                Loading your documents...
              </p>
            </div>

          ) : filteredDocuments.length > 0 ? (

            <div className="divide-y divide-slate-100 dark:divide-[#2A2A32]">

              {filteredDocuments.map((document) => (

                <div
                  key={document.document_id}
                  className="grid grid-cols-1 gap-3 px-5 py-4 transition hover:bg-slate-50 dark:hover:bg-[#222229] md:grid-cols-12 md:items-center md:gap-4"
                >

                  {/* DOCUMENT NAME */}
                  <div className="flex min-w-0 items-center gap-3 md:col-span-4">
                    <div className="shrink-0 rounded-lg bg-red-50 p-2.5 text-red-500 dark:bg-red-500/10">
                      <FileText size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {document.filename}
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
                      {formatSize(document.file_size)}
                    </span>
                  </div>

                  {/* CHUNKS */}
                  <div className="flex items-center justify-between md:col-span-2 md:block">
                    <span className="text-[10px] text-slate-400 md:hidden">
                      Total Chunks
                    </span>

                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      {document.chunk_count ?? 0}
                    </span>
                  </div>

                  {/* UPLOAD DATE */}
                  <div className="flex items-center justify-between md:col-span-2 md:block">
                    <span className="text-[10px] text-slate-400 md:hidden">
                      Uploaded
                    </span>

                    <span className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                      <Clock size={13} className="hidden md:block" />
                      {formatDate(document.uploaded_at)}
                    </span>
                  </div>

                  {/* STATUS */}
                  <div className="flex items-center justify-between md:col-span-1 md:block">
                    <span className="text-[10px] text-slate-400 md:hidden">
                      Status
                    </span>

                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${
                        document.status === "ready"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                      }`}
                    >
                      {document.status || "unknown"}
                    </span>
                  </div>

                  {/* DELETE */}
                  <div className="flex items-center justify-end md:col-span-1">
                    <button
                      type="button"
                      onClick={() => handleDelete(document)}
                      disabled={deletingId === document.document_id || uploading}
                      title="Delete document"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40 dark:hover:bg-red-500/10"
                    >
                      {deletingId === document.document_id ? (
                        <RefreshCw
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>

                </div>
              ))}

            </div>

          ) : (

            /* EMPTY STATE */
            <div className="px-5 py-16 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-[#2A2A32]">
                <FileText size={30} />
              </div>

              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {documents.length === 0
                  ? "No documents yet"
                  : "No matching documents"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
                {documents.length === 0
                  ? "Upload a PDF using the upload section above to build your knowledge base."
                  : "Try searching with a different document name."}
              </p>
            </div>

          )}

        </div>

      </div>
    </div>
  );
}

export default Documents;
