
import { useState, useRef, useEffect } from "react";

import {
  Send,
  Plus,
  Upload,
  Bot,
  User,
  FileText,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  BrainCircuit,
  ChevronRight,
  X,
  Copy,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Square,
  Lightbulb,
} from "lucide-react";

import { uploadPDF, sendMessage } from "../services/api";
import { useChat } from "../context/ChatContext";
import MarkdownMessage from "../components/MarkdownMessage";

function Chat() {
  const {
    activeChat,
    activeChatId,
    createChat,
    addMessageToChat,
    updateMessageInChat,
  } = useChat();

  const messages = activeChat?.messages || [];

  // Suggested questions
  const suggestedQuestions = [
    "Summarize this document",
    "What are the key points?",
    "What are the important topics covered?",
    "Explain the document in simple terms",
    "What are the key facts and details?",
  ];

  // Upload states
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState("");
  const [uploadedDocumentId, setUploadedDocumentId] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [showUploadMenu, setShowUploadMenu] = useState(false);

  // Chat states
  const [question, setQuestion] = useState("");
  const [loadingChatId, setLoadingChatId] = useState(null);
  const [copiedMessageIndex, setCopiedMessageIndex] = useState(null);

  const loading =
    loadingChatId === activeChatId &&
    loadingChatId !== null;

  // References
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);
  const textareaRef = useRef(null);

  // Convert backend errors into readable text
  const getErrorMessage = (error) => {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      return detail
        .map((item) => {
          const field = item.loc?.slice(1).join(".");
          return field
            ? `${field}: ${item.msg}`
            : item.msg || "Validation error";
        })
        .join(", ");
    }

    if (detail && typeof detail === "object") {
      return detail.msg || "Request validation failed.";
    }

    return error.message || "Something went wrong.";
  };

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";

    const maxHeight = 128;

    textarea.style.height = `${Math.min(
      textarea.scrollHeight,
      maxHeight
    )}px`;

    textarea.style.overflowY =
      textarea.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [question]);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // PDF file selection
  const handleFileChange = async (event) => {
    const selectedFile = event.target.files?.[0];

    event.target.value = "";

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setUploadStatus({
        type: "error",
        text: "Please select a PDF file.",
      });
      return;
    }

    setFile(selectedFile);
    setShowUploadMenu(false);
    setUploadStatus(null);

    await handleUpload(selectedFile);
  };

  // PDF Upload
  const handleUpload = async (selectedFile) => {
    if (!selectedFile || uploading) return;

    try {
      setUploading(true);
      setUploadStatus(null);

      const formData = new FormData();
      formData.append("file", selectedFile);

      const result = await uploadPDF(formData);

      // Save uploaded document details
      setUploadedFile(
        result.filename || selectedFile.name
      );

      setUploadedDocumentId(result.document_id);

      setFile(null);

      setUploadStatus({
        type: "success",
        text: `${result.filename || selectedFile.name} uploaded successfully.`,
      });
    } catch (error) {
      console.error("PDF UPLOAD ERROR:", error);

      setUploadStatus({
        type: "error",
        text: getErrorMessage(error),
      });

      setFile(null);
    } finally {
      setUploading(false);
    }
  };

  // Select suggested question
  const handleSuggestedQuestion = (suggestion) => {
    setQuestion(suggestion);
    textareaRef.current?.focus();
  };

  // Get selected document IDs
  const getSelectedDocumentIds = () => {
    return uploadedDocumentId
      ? [uploadedDocumentId]
      : undefined;
  };

  // Send Message
  const handleSend = async (event) => {
    event.preventDefault();

    const currentQuestion = question.trim();

    if (!currentQuestion || loadingChatId !== null) return;

    let chatId = activeChatId;

    const controller = new AbortController();

    try {
      if (!chatId) {
        chatId = createChat();
      }

      addMessageToChat(chatId, {
        role: "user",
        content: currentQuestion,
      });

      setQuestion("");
      setLoadingChatId(chatId);

      abortControllerRef.current = controller;

      const response = await sendMessage(
        currentQuestion,
        controller.signal,
        getSelectedDocumentIds()
      );

      addMessageToChat(chatId, {
        role: "assistant",
        content: response.answer || "No answer returned.",
        sources: response.sources || [],
      });
    } catch (error) {
      if (
        error.code === "ERR_CANCELED" ||
        error.name === "CanceledError"
      ) {
        console.log("Response generation stopped.");
        return;
      }

      console.error("CHAT ERROR:", error);

      if (chatId) {
        addMessageToChat(chatId, {
          role: "assistant",
          content: getErrorMessage(error),
          sources: [],
          isError: true,
        });
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }

      setLoadingChatId(null);
    }
  };

  // Stop response generation
  const handleStopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  };

  // Copy entire assistant answer
  const handleCopyAnswer = async (content, index) => {
    try {
      await navigator.clipboard.writeText(content);

      setCopiedMessageIndex(index);

      setTimeout(() => {
        setCopiedMessageIndex((previous) =>
          previous === index ? null : previous
        );
      }, 2000);
    } catch (error) {
      console.error("COPY ERROR:", error);
    }
  };

  // Regenerate assistant response
  const handleRegenerate = async (messageIndex) => {
    if (!activeChatId || loadingChatId !== null) return;

    let userMessage = null;

    for (let i = messageIndex - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        userMessage = messages[i];
        break;
      }
    }

    if (!userMessage) return;

    const chatId = activeChatId;
    const controller = new AbortController();

    try {
      setLoadingChatId(chatId);

      abortControllerRef.current = controller;

      const response = await sendMessage(
        userMessage.content,
        controller.signal,
        getSelectedDocumentIds()
      );

      updateMessageInChat(chatId, messageIndex, {
        content: response.answer || "No answer returned.",
        sources: response.sources || [],
        isError: false,
        feedback: null,
      });
    } catch (error) {
      if (
        error.code === "ERR_CANCELED" ||
        error.name === "CanceledError"
      ) {
        console.log("Regeneration stopped.");
        return;
      }

      console.error("REGENERATE ERROR:", error);

      updateMessageInChat(chatId, messageIndex, {
        content: getErrorMessage(error),
        sources: [],
        isError: true,
        feedback: null,
      });
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }

      setLoadingChatId(null);
    }
  };

  // Like / Dislike feedback
  const handleFeedback = (messageIndex, feedback) => {
    if (!activeChatId || !updateMessageInChat) return;

    const currentFeedback = messages[messageIndex]?.feedback;

    updateMessageInChat(activeChatId, messageIndex, {
      feedback: currentFeedback === feedback ? null : feedback,
    });
  };

  // Remove duplicate sources
  const getSources = (sources = []) => {
    const unique = new Map();

    sources.forEach((source) => {
      const name =
        typeof source === "string"
          ? source
          : source.source ||
            source.filename ||
            source.file_path ||
            "";

      if (!name) return;

      const page =
        typeof source === "object" && source !== null
          ? source.page
          : null;

      const key = `${name}-${page ?? ""}`;

      if (!unique.has(key)) {
        unique.set(key, { name, page });
      }
    });

    return Array.from(unique.values());
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-slate-50 dark:bg-[#212121]">

      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 dark:border-[#424242]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
              Research Assistant
            </h1>

            <span className="rounded-md bg-indigo-100 px-2 py-1 text-[10px] font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              RAG
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-500 dark:text-[#B4B4B4]">
            Ask questions using your document knowledge base.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-[#424242] dark:bg-[#2F2F2F]">
          <Bot size={15} className="text-indigo-500 dark:text-indigo-400" />

          <span className="text-xs text-slate-600 dark:text-[#B4B4B4]">
            Gemini 3.5 Flash Lite
          </span>
        </div>
      </div>

      {/* CONVERSATION */}
      <div className="flex-1 space-y-8 overflow-y-auto px-4 py-8 sm:px-6">

        {/* EMPTY STATE */}
        {messages.length === 0 && (
          <div className="flex min-h-full flex-col items-center justify-center text-center">
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 dark:border-indigo-500/20 dark:bg-indigo-500/10">
              <BrainCircuit
                size={36}
                className="text-indigo-600 dark:text-indigo-400"
              />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-slate-900 dark:text-white">
              What would you like to research?
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-[#B4B4B4]">
              Upload your documents and ask questions.
              RAGify AI retrieves relevant information and
              generates context-aware answers.
            </p>

            {/* SUGGESTED QUESTIONS */}
            <div className="mt-7 w-full max-w-lg">
              <div className="mb-3 flex items-center justify-center gap-2">
                <Lightbulb
                  size={15}
                  className="text-indigo-500 dark:text-indigo-400"
                />
                <p className="text-xs font-semibold text-slate-600 dark:text-[#B4B4B4]">
                  Suggested questions
                </p>
              </div>

              <p className="mb-4 text-xs text-slate-400 dark:text-[#8E8E8E]">
                Try asking something about your uploaded document
              </p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {suggestedQuestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleSuggestedQuestion(item)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-[#424242] dark:bg-[#2F2F2F] dark:text-[#B4B4B4] dark:hover:border-indigo-500/40 dark:hover:bg-[#383838] dark:hover:text-indigo-300"
                  >
                    <span>{item}</span>
                    <ChevronRight
                      size={14}
                      className="shrink-0 text-slate-400"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MESSAGES */}
        {messages.map((message, index) => (
          <div
            key={`${activeChatId}-${index}`}
            className={`flex gap-3 sm:gap-4 ${
              message.role === "user" ? "flex-row-reverse" : ""
            }`}
          >
            {/* AVATAR */}
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                message.role === "user"
                  ? "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300"
                  : "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"
              }`}
            >
              {message.role === "user" ? (
                <User size={18} />
              ) : (
                <Bot size={18} />
              )}
            </div>

            {/* MESSAGE CONTENT */}
            <div
              className={`min-w-0 max-w-[90%] overflow-hidden rounded-2xl border p-4 sm:max-w-[85%] sm:p-5 ${
                message.role === "user"
                  ? "border-indigo-200 bg-indigo-50 dark:border-[#424242] dark:bg-[#2F2F2F]"
                  : message.isError
                    ? "border-red-200 bg-red-50 dark:border-red-500/20 dark:bg-red-500/5"
                    : "border-slate-200 bg-white dark:border-transparent dark:bg-transparent"
              }`}
            >
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#8E8E8E]">
                {message.role === "user" ? "You" : "RAGify AI"}
              </p>

              {/* MARKDOWN */}
              {message.role === "assistant" ? (
                <MarkdownMessage content={message.content} />
              ) : (
                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700 dark:text-[#ECECEC]">
                  {message.content}
                </p>
              )}

              {/* SOURCES */}
              {message.sources?.length > 0 && (
                <div className="mt-5 border-t border-slate-200 pt-4 dark:border-[#424242]">
                  <p className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-wider text-indigo-600 dark:text-indigo-300">
                    <FileText size={13} />
                    SOURCES ({getSources(message.sources).length})
                  </p>

                  <div className="space-y-2">
                    {getSources(message.sources).map((source, i) => (
                      <div
                        key={`${source.name}-${i}`}
                        className="flex items-center gap-2 rounded-lg bg-slate-100 p-2 dark:bg-[#2F2F2F]"
                      >
                        <FileText
                          size={13}
                          className="shrink-0 text-indigo-500 dark:text-indigo-400"
                        />

                        <span className="break-all text-xs text-slate-600 dark:text-[#B4B4B4]">
                          {source.name}
                        </span>

                        {source.page !== null &&
                          source.page !== undefined && (
                            <span className="ml-auto shrink-0 text-[10px] text-slate-500">
                              Page {Number(source.page) + 1}
                            </span>
                          )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ASSISTANT ACTIONS */}
              {message.role === "assistant" && !message.isError && (
                <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-slate-200 pt-3 dark:border-[#424242]">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyAnswer(message.content, index)
                    }
                    title="Copy answer"
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 dark:text-[#B4B4B4] dark:hover:bg-[#2F2F2F] dark:hover:text-indigo-300"
                  >
                    {copiedMessageIndex === index ? (
                      <CheckCircle2 size={15} className="text-emerald-500" />
                    ) : (
                      <Copy size={15} />
                    )}

                    {copiedMessageIndex === index ? "Copied" : "Copy"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRegenerate(index)}
                    disabled={loadingChatId !== null}
                    title="Regenerate response"
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-[#B4B4B4] dark:hover:bg-[#2F2F2F] dark:hover:text-indigo-300"
                  >
                    <RefreshCw size={15} />
                    Regenerate
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeedback(index, "like")}
                    title="Good response"
                    className={`rounded-lg p-2 transition ${
                      message.feedback === "like"
                        ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : "text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:text-[#B4B4B4] dark:hover:bg-[#2F2F2F]"
                    }`}
                  >
                    <ThumbsUp
                      size={15}
                      fill={
                        message.feedback === "like"
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeedback(index, "dislike")}
                    title="Bad response"
                    className={`rounded-lg p-2 transition ${
                      message.feedback === "dislike"
                        ? "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400"
                        : "text-slate-500 hover:bg-slate-100 hover:text-red-600 dark:text-[#B4B4B4] dark:hover:bg-[#2F2F2F]"
                    }`}
                  >
                    <ThumbsDown
                      size={15}
                      fill={
                        message.feedback === "dislike"
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* LOADING */}
        {loading && (
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
              <Bot size={18} />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-indigo-600 dark:border-[#424242] dark:bg-[#2F2F2F] dark:text-indigo-300">
              <LoaderCircle size={15} className="animate-spin" />
              Processing your query...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT AREA */}
      <div className="border-t border-slate-200 bg-white p-4 sm:p-5 dark:border-[#424242] dark:bg-[#212121]">

        {/* UPLOAD STATUS */}
        {(uploading || uploadStatus || uploadedFile) && (
          <div className="mx-auto mb-3 flex max-w-4xl items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-[#424242] dark:bg-[#2F2F2F]">
            {uploading ? (
              <LoaderCircle size={15} className="animate-spin text-indigo-500" />
            ) : uploadStatus?.type === "success" ? (
              <CheckCircle2 size={15} className="text-emerald-500" />
            ) : uploadStatus?.type === "error" ? (
              <AlertCircle size={15} className="text-red-500" />
            ) : (
              <FileText size={15} className="text-indigo-500" />
            )}

            <span className="min-w-0 flex-1 truncate text-xs text-slate-600 dark:text-[#ECECEC]">
              {uploading
                ? `Uploading ${file?.name || "PDF"}...`
                : uploadStatus?.text || uploadedFile}
            </span>

            {!uploading && (
              <button
                type="button"
                onClick={() => {
                  setUploadStatus(null);
                  setUploadedFile("");
                  setUploadedDocumentId(null);
                }}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                title="Dismiss"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        {/* CHAT FORM */}
        <form onSubmit={handleSend} className="mx-auto max-w-4xl">
          <div className="relative flex items-end gap-2 rounded-2xl border border-slate-300 bg-slate-50 p-2 transition focus-within:border-indigo-400 dark:border-[#424242] dark:bg-[#2F2F2F] dark:focus-within:border-indigo-500/50">

            {/* PLUS BUTTON */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowUploadMenu((value) => !value)}
                disabled={uploading}
                title="Add documents"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-200 disabled:opacity-40 dark:text-[#B4B4B4] dark:hover:bg-[#424242]"
              >
                <Plus size={21} />
              </button>

              {/* UPLOAD MENU */}
              {showUploadMenu && (
                <div className="absolute bottom-14 left-0 z-20 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-[#424242] dark:bg-[#2F2F2F]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUploadMenu(false);
                      fileInputRef.current?.click();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-100 dark:text-[#ECECEC] dark:hover:bg-[#424242]"
                  >
                    <Upload size={17} className="text-indigo-500" />
                    <span>Upload PDF</span>
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {/* QUESTION INPUT */}
            <textarea
              ref={textareaRef}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask anything about your documents..."
              disabled={loadingChatId !== null}
              rows={1}
              className="max-h-32 min-h-10 min-w-0 flex-1 resize-none overflow-y-hidden bg-transparent px-2 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-50 dark:text-white dark:placeholder:text-[#8E8E8E]"
            />

            {/* SEND / STOP BUTTON */}
            {loadingChatId !== null ? (
              <button
                type="button"
                onClick={handleStopGenerating}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500 text-white transition hover:bg-red-600"
                title="Stop generating"
              >
                <Square size={15} fill="currentColor" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!question.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-500 disabled:opacity-40"
                title="Send message"
              >
                <Send size={17} />
              </button>
            )}
          </div>

          <p className="mt-3 text-center text-[10px] text-slate-400 dark:text-[#8E8E8E]">
            AI-generated responses should be verified against source documents.
          </p>
        </form>
      </div>
    </section>
  );
}

export default Chat;
