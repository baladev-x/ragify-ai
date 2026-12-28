
import {
  Children,
  isValidElement,
  useState,
} from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import "highlight.js/styles/github-dark.css";

// Extract code text for Copy button
function extractText(node) {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }

  if (isValidElement(node)) {
    return extractText(node.props.children);
  }

  return "";
}

// Copy code button
function CopyButton({ code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Unable to copy code:", error);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded-md border border-[#424242] bg-[#2F2F2F] px-3 py-1 text-xs text-[#B4B4B4] transition hover:bg-[#383838] hover:text-white"
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function MarkdownMessage({ content }) {
  return (
    <div className="markdown-content min-w-0 text-sm leading-7 text-slate-800 dark:text-[#E5E5E5]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-4 mt-6 text-2xl font-bold">
              {children}
            </h1>
          ),

          h2: ({ children }) => (
            <h2 className="mb-3 mt-5 text-xl font-bold">
              {children}
            </h2>
          ),

          h3: ({ children }) => (
            <h3 className="mb-2 mt-4 text-lg font-semibold">
              {children}
            </h3>
          ),

          p: ({ children }) => (
            <p className="mb-4 whitespace-pre-wrap">
              {children}
            </p>
          ),

          ul: ({ children }) => (
            <ul className="mb-4 ml-6 list-disc space-y-1">
              {children}
            </ul>
          ),

          ol: ({ children }) => (
            <ol className="mb-4 ml-6 list-decimal space-y-1">
              {children}
            </ol>
          ),

          li: ({ children }) => (
            <li className="pl-1">{children}</li>
          ),

          strong: ({ children }) => (
            <strong className="font-bold text-slate-950 dark:text-white">
              {children}
            </strong>
          ),

          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-4 border-indigo-500 bg-slate-100 py-2 pl-4 dark:bg-[#2F2F2F]">
              {children}
            </blockquote>
          ),

          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 underline dark:text-indigo-400"
            >
              {children}
            </a>
          ),

          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-[#424242]">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),

          th: ({ children }) => (
            <th className="border-b border-slate-200 bg-slate-100 px-4 py-3 font-semibold dark:border-[#424242] dark:bg-[#2F2F2F]">
              {children}
            </th>
          ),

          td: ({ children }) => (
            <td className="border-b border-slate-200 px-4 py-3 dark:border-[#424242]">
              {children}
            </td>
          ),

          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className);

            return (
              <code
                className={
                  isBlock
                    ? `${className} font-mono`
                    : "rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-[#2F2F2F]"
                }
                {...props}
              >
                {children}
              </code>
            );
          },

          pre: ({ children }) => {
            const codeElement = Children.toArray(children).find(
              (child) => isValidElement(child)
            );

            const code = codeElement
              ? extractText(codeElement.props.children).replace(/\n$/, "")
              : extractText(children).replace(/\n$/, "");

            const languageClass = codeElement?.props?.className || "";
            const language =
              languageClass.match(/language-([\w-]+)/)?.[1] || "code";

            return (
              <div className="my-5 overflow-hidden rounded-xl border border-slate-700 dark:border-[#424242] bg-[#0d1117]">
                <div className="flex items-center justify-between border-b border-[#424242] bg-[#2F2F2F] px-4 py-2">
                  <span className="text-xs font-medium text-[#B4B4B4]">
                    {language}
                  </span>

                  <CopyButton code={code} />
                </div>

                <pre className="overflow-x-auto p-4 text-[13px] leading-6">
                  {children}
                </pre>
              </div>
            );
          },

          hr: () => (
            <hr className="my-6 border-slate-200 dark:border-[#424242]" />
          ),
        }}
      >
        {content || ""}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownMessage;
