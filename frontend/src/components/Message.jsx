import { useState } from "react";
import {
  Copy,
  ThumbsUp,
  ThumbsDown,
  Check,
  User,
  X,
  ExternalLink,
} from "lucide-react";
import Markdown from "react-markdown";
import NivanIcon from "../../public/NivanIcon";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

function Message({ role, content, createdAt, images = [] }) {
  const [copied, setCopied] = useState(false);
  const [copyCode, setCopyCode] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const isUser = role === "user";

  let displayContent = "";
  if (typeof content === "string") {
    displayContent = content;
  } else if (content && typeof content === "object") {
    displayContent =
      content.response ||
      content.answer ||
      content.text ||
      content.message ||
      "";
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };
  const handleCopyCode = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopyCode(value);
      setTimeout(() => {
        setCopyCode(null);
      }, 1500);
    } catch (error) {
      console.error("Code copy failed:", error);
    }
  };

  return (
    <>
      <div
        className={`flex gap-3 w-full ${isUser ? "justify-end" : "justify-start"}`}
      >
        <div
          className={`flex gap-2 sm:gap-3 w-full max-w-[95%] sm:max-w-[85%] min-w-0 ${isUser ? "flex-row-reverse" : "flex-row"}`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1 ${isUser ? "bg-[#13131D] border border-[#272735] text-[#9292A5]" : "bg-[#13131D] border border-[#8B5CF6]/30 shadow-[0_0_12px_rgba(139,92,246,0.4)]"}`}
          >
            {isUser ? <User size={15} /> : <NivanIcon size={20} />}
          </div>
          <div
            className={`flex flex-col min-w-0 ${isUser ? "items-end w-fit max-w-full" : "items-start flex-1 w-0"}`}
          >
            {images.length > 0 && (
              <div className="mb-3 w-full">
                <p className="text-xs text-[#9292A5] mb-2">
                  {images.length} images found
                </p>
                <div className="grid grid-cols-2 gap-2 w-full max-w-95">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      onClick={() => setSelectedImage(image)}
                      className="group relative aspect-4/3 w-full min-w-0 overflow-hidden rounded-xl border border-[#272735] bg-[#13131D] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
                    >
                      <img
                        src={image}
                        alt={`Search result ${index + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.remove();
                        }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end justify-end p-2">
                        <span className="bg-black/60 text-white rounded-lg p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <ExternalLink size={14} />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {displayContent && (
              <div
                className={`w-full py-3 px-4 rounded-2xl text-[15px] sm:text-[16px] leading-7 wrap-break-word overflow-hidden ${isUser ? "bg-[#29213F] text-[#F4F4F5] rounded-tr-md border border-[#8B5CF6]/20" : "bg-transparent border-none text-[#F4F4F5]"}`}
              >
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => (
                      <h1 className="text-2xl sm:text-3xl font-bold mt-6 mb-4 text-white leading-tight">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-xl sm:text-2xl font-semibold mt-5 mb-3 text-white">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-lg sm:text-xl font-semibold mt-4 mb-2 text-[#E4E4EB]">
                        {children}
                      </h3>
                    ),
                    h4: ({ children }) => (
                      <h4 className="text-base font-semibold mt-3 mb-2 text-[#E4E4EB]">
                        {children}
                      </h4>
                    ),
                    p: ({ children }) => (
                      <p className="mb-3 leading-7 text-[#E4E4EB] whitespace-pre-wrap wrap-break-word">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc pl-6 space-y-2 my-3 text-[#E4E4EB]">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal pl-6 space-y-2 my-3 text-[#E4E4EB]">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => (
                      <li className="pl-1 leading-7 wrap-break-word">
                        {children}
                      </li>
                    ),
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#A78BFA] underline underline-offset-4 decoration-[#8B5CF6]/40 hover:text-[#C4B5FD] hover:decoration-[#A78BFA] break-all transition-colors"
                      >
                        {children}
                      </a>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-bold text-white">
                        {children}
                      </strong>
                    ),
                    em: ({ children }) => (
                      <em className="italic text-[#D4D4E0]">{children}</em>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-[#8B5CF6] pl-4 py-1 my-4 bg-[#8B5CF6]/5 rounded-r-lg text-[#B8B8C7]">
                        {children}
                      </blockquote>
                    ),
                    code: ({ className, children }) => {
                      if (!className)
                        return (
                          <code className="rounded-md bg-[#272735] px-1.5 py-0.5 font-mono text-[0.9em] text-[#C4B5FD] wrap-break-word">
                            {children}
                          </code>
                        );
                      return <code className={className}>{children}</code>;
                    },
                    pre: ({ children }) => {
                      const codeElement = Array.isArray(children)
                        ? children[0]
                        : children;
                      const value = String(
                        codeElement?.props?.children ?? "",
                      ).replace(/\n$/, "");
                      const language =
                        codeElement?.props?.className?.match(
                          /language-([\w-]+)/,
                        )?.[1] || "text";
                      const isCopied = copyCode === value;
                      return (
                        <div className="my-4 w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-[#383849] bg-[#13131D] shadow-lg">
                          <div className="flex items-center justify-between gap-3 border-b border-[#272735] bg-[#191925] px-3 py-2.5 sm:px-4">
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="shrink-0 text-sm text-[#A78BFA]">
                                {"</>"}
                              </span>
                              <span className="truncate text-xs font-semibold capitalize text-[#E4E4EB] sm:text-sm">
                                {language}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(value)}
                              className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-[#9292A5] transition-colors hover:bg-[#272735] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
                              title="Copy code"
                            >
                              {isCopied ? (
                                <>
                                  <Check size={14} className="text-green-400" />
                                  <span className="text-green-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={14} />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain">
                            <SyntaxHighlighter
                              language={language === "text" ? "text" : language}
                              style={vscDarkPlus}
                              PreTag="div"
                              showLineNumbers
                              wrapLongLines={false}
                              customStyle={{
                                margin: 0,
                                padding: "16px",
                                background: "#13131D",
                                fontSize: "13px",
                                lineHeight: "1.8",
                                minWidth: "100%",
                              }}
                              codeTagProps={{
                                style: { fontFamily: "monospace" },
                              }}
                            >
                              {value}
                            </SyntaxHighlighter>
                          </div>
                        </div>
                      );
                    },
                    table: ({ children }) => (
                      <div className="w-full overflow-x-auto my-4 rounded-lg border border-[#383849]">
                        <table className="w-full min-w-125 border-collapse text-sm text-left">
                          {children}
                        </table>
                      </div>
                    ),
                    thead: ({ children }) => (
                      <thead className="bg-[#1C1C29] text-white">
                        {children}
                      </thead>
                    ),
                    th: ({ children }) => (
                      <th className="border-b border-r border-[#383849] px-3 py-3 font-semibold whitespace-nowrap">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border-b border-r border-[#383849] px-3 py-3 text-[#D4D4E0]">
                        {children}
                      </td>
                    ),
                    hr: () => <hr className="border-[#383849] my-5" />,

                    img: ({ src, alt }) => (
                      <img
                        src={src}
                        alt={alt || "Generated Image"}
                        loading="lazy"
                        onClick={() => setSelectedImage(src)}
                        className="w-full max-w-2xl h-auto rounded-xl my-4 border border-[#383849] object-contain cursor-zoom-in hover:opacity-90 transition duration-200"
                        onError={(e) => {
                          console.error("Image loading failed:", src);
                          e.currentTarget.alt =
                            "Unable to load generated image";
                        }}
                      />
                    ),
                  }}
                >
                  {displayContent}
                </Markdown>
              </div>
            )}
            <div
              className={`flex items-center gap-1 mt-1.5 px-1 ${isUser ? "flex-row-reverse" : "flex-row"}`}
            >
              <span className="text-[11px] text-[#9292A5]">
                {createdAt
                  ? new Date(createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </span>
              {!isUser && (
                <>
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-md text-[#9292A5] hover:text-[#A78BFA] hover:bg-[#13131D]"
                    title="Copy"
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                  <button
                    className="p-1.5 rounded-md text-[#9292A5] hover:text-[#A78BFA] hover:bg-[#13131D]"
                    title="Good"
                  >
                    <ThumbsUp size={13} />
                  </button>
                  <button
                    className="p-1.5 rounded-md text-[#9292A5] hover:text-[#A78BFA] hover:bg-[#13131D]"
                    title="Bad"
                  >
                    <ThumbsDown size={13} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X size={22} />
          </button>
          <img
            src={selectedImage}
            alt="Preview"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] object-contain rounded-xl"
          />
        </div>
      )}
    </>
  );
}

export default Message;
