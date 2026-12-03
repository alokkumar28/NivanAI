import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import {
  Check,
  Code2,
  Copy,
  Eye,
  PanelRightClose,
  PanelRightOpen,
  X,
} from "lucide-react";
import { Editor } from "@monaco-editor/react";

function Artifact() {
  const { artifacts = [] } = useSelector((state) => state.message);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tab, setTab] = useState("code");
  const [activeFile, setActiveFile] = useState(0);
  const [copied, setCopied] = useState(false);
  const [prevArtifactId, setPrevArtifactId] = useState(artifact?.id);

  // Safely get the current artifact and its files.
  const artifact = artifacts?.[0] || null;
  const files = Array.isArray(artifact?.files) ? artifact.files : [];
  const file = files[activeFile] || null;

  // Reset active file when generated artifact changes.
  if (artifact?.id !== prevArtifactId) {
    setPrevArtifactId(artifact?.id);
    setActiveFile(0);
    setTab("code");
    setCopied(false);
  }

  // Keep active file index valid.
  useEffect(() => {
    if (activeFile >= files.length) setActiveFile(0);
  }, [files.length, activeFile]);

  // Find HTML, CSS and JS files for preview.
  const htmlFile = files.find((f) =>f.name?.toLowerCase().endsWith(".html"),)?.content;
  const cssFile = files.find((f) =>f.name?.toLowerCase().endsWith(".css"),)?.content;
  const jsFile = files.find((f) =>f.name?.toLowerCase().endsWith(".js"),)?.content;
  const canPreview = Boolean(htmlFile);

  const previewDoc = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <style>
    ${cssFile || ""}
    /* Global responsive fixes */
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }
    html,
    body {
      width: 100%;
      min-height: 100%;
      margin: 0;
    }
    body {
      overflow-x: hidden;
    }
    img,
    video,
    canvas,
    iframe {
      max-width: 100%;
    }
    @media (max-width: 480px) {
      body {
        width: 100%;
        overflow-x: hidden;
      }
      img,
      video {
        height: auto;
      }
    }
  </style>
</head>

<body>
  ${htmlFile || ""}
  <script>${jsFile || ""}</script>
</body>
</html>`;

  // Copy active file.
  const handleCopy = async () => {
    if (!file?.content) return;
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  // Detect Monaco editor language.
  const detectLanguage = (fileName = "") => {
    const name = fileName.toLowerCase();
    if (name.endsWith(".html")) return "html";
    if (name.endsWith(".css")) return "css";
    if (name.endsWith(".js") || name.endsWith(".jsx")) return "javascript";
    if (name.endsWith(".ts") || name.endsWith(".tsx")) return "typescript";
    if (name.endsWith(".json")) return "json";
    if (name.endsWith(".py")) return "python";
    if (name.endsWith(".java")) return "java";
    if (name.endsWith(".cpp") || name.endsWith(".cc") || name.endsWith(".h"))
      return "cpp";
    if (name.endsWith(".c")) return "c";
    if (name.endsWith(".cs")) return "csharp";
    if (name.endsWith(".go")) return "go";
    if (name.endsWith(".rs")) return "rust";
    if (name.endsWith(".php")) return "php";
    if (name.endsWith(".rb")) return "ruby";
    if (name.endsWith(".swift")) return "swift";
    if (name.endsWith(".kt")) return "kotlin";
    if (name.endsWith(".dart")) return "dart";
    if (name.endsWith(".sql")) return "sql";
    if (name.endsWith(".sh")) return "bash";
    if (name.endsWith(".r")) return "r";
    if (name.endsWith(".vue")) return "vue";
    if (name.endsWith(".svelte")) return "svelte";
    if (name.endsWith(".md")) return "markdown";
    if (name.endsWith(".xml")) return "xml";
    if (name.endsWith(".yaml") || name.endsWith(".yml")) return "yaml";
    if (name.endsWith(".scss")) return "scss";
    if (name.endsWith(".less")) return "less";
    if (name.endsWith(".graphql") || name.endsWith(".gql")) return "graphql";
    if (name.endsWith(".toml")) return "toml";
    if (name.endsWith(".txt")) return "plaintext";
    return "plaintext";
  };

  // Shared Artifact UI for desktop and mobile.
  const renderArtifactContent = () => (
    <div className="flex flex-col h-full min-h-0 bg-[#09090F]">
      {/* ================= HEADER ================= */}
      <div className="h-14 px-3 sm:px-4 border-b border-[#272735] flex items-center gap-2 shrink-0">
        {/* Desktop collapse button */}
        <button
          onClick={() => setCollapsed(true)}
          className="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg text-[#9292A5] hover:text-[#A78BFA] hover:bg-[#13131D] transition-colors shrink-0"
          title="Collapse Artifact"
          aria-label="Collapse Artifact"
        >
          <PanelRightClose size={17} />
        </button>

        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden order-last flex items-center justify-center w-8 h-8 shrink-0 rounded-lg text-[#9292A5] hover:text-[#A78BFA] hover:bg-[#13131D] transition-colors"
          title="Close Artifact"
          aria-label="Close Artifact"
        >
          <X size={18} />
        </button>

        {/* Artifact title */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 flex items-center justify-center shrink-0">
            <Code2 size={14} className="text-[#A78BFA]" />
          </div>
          <h2 className="text-[13px] font-semibold text-[#F4F4F5] truncate">
            {artifact?.title || "Artifact"}
          </h2>
        </div>

        {/* Copy button */}
        <button
          onClick={handleCopy}
          disabled={!file?.content}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[#9292A5] hover:text-[#A78BFA] hover:bg-[#13131D] transition-colors shrink-0 disabled:opacity-40"
          title="Copy active file"
        >
          {copied ? (
            <Check size={15} className="text-green-400" />
          ) : (
            <Copy size={15} />
          )}
          <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
        </button>

        {/* Code / Preview buttons */}
        {canPreview && files.length > 0 && (
          <div className="flex items-center gap-0.5 bg-[#13131D] border border-[#272735] p-1 rounded-lg shrink-0">
            <button
              onClick={() => setTab("code")}
              className={`flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors ${tab === "code" ? "bg-[#8B5CF6] text-white" : "text-[#9292A5] hover:text-[#F4F4F5]"}`}
            >
              <Code2 size={12} /> Code
            </button>
            <button
              onClick={() => setTab("preview")}
              className={`flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors ${tab === "preview" ? "bg-[#8B5CF6] text-white" : "text-[#9292A5] hover:text-[#F4F4F5]"}`}
            >
              <Eye size={12} /> Preview
            </button>
          </div>
        )}
      </div>

      {/* ================= FILE TABS ================= */}
      {files.length > 0 && tab === "code" && (
        <div className="flex items-center border-b border-[#272735] overflow-x-auto shrink-0 scrollbar-none [&::-webkit-scrollbar]:hidden">
          {files.map((item, index) => (
            <button
              key={`${item.name}-${index}`}
              onClick={() => {
                setActiveFile(index);
                setCopied(false);
              }}
              className={`px-4 py-3 text-[11px] font-medium whitespace-nowrap border-r border-[#272735] relative transition-colors ${activeFile === index ? "bg-[#13131D] text-[#A78BFA]" : "text-[#9292A5] hover:text-[#F4F4F5] hover:bg-[#13131D]"}`}
            >
              {item.name}
              {activeFile === index && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#8B5CF6] rounded-t-full" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* ================= EDITOR / PREVIEW ================= */}
      <div className="flex-1 min-h-0 min-w-0 relative overflow-hidden">
        {/* Empty state */}
        {!artifact || files.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <div className="w-12 h-12 rounded-xl bg-[#13131D] border border-[#272735] flex items-center justify-center mb-4">
              <Code2 size={22} className="text-[#A78BFA]" />
            </div>
            <h3 className="text-sm font-semibold text-[#F4F4F5] mb-2">
              No Artifact Yet
            </h3>
            <p className="text-xs text-[#9292A5] max-w-62.5 leading-relaxed">
              Generated code and files will appear here when NivanAI creates an
              artifact.
            </p>
          </div>
        ) : tab === "preview" && canPreview ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            <iframe
              srcDoc={previewDoc}
              title="Artifact Preview"
              sandbox="allow-scripts"
              className="w-full h-full bg-white border-0"
            />
          </motion.div>
        ) : (
          <motion.div
            key="code"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            <Editor
              theme="vs-dark"
              language={detectLanguage(file?.name)}
              value={file?.content || ""}
              options={{
                readOnly: true,
                minimap: { enabled: false },
                fontSize: 13,
                wordWrap: "on",
                automaticLayout: true,
                scrollBeyondLastLine: false,
                padding: { top: 16 },
                lineNumbers: "on",
                renderLineHighlight: "none",
                smoothScrolling: true,
                scrollbar: {
                  verticalScrollbarSize: 8,
                  horizontalScrollbarSize: 8,
                },
              }}
            />
          </motion.div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* ==============DESKTOP ARTIFACT PANEL=============== */}
      <motion.aside
        initial={false}
        animate={{
          width: collapsed ? 0 : "min(42vw, 680px)",
          opacity: collapsed ? 0 : 1,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden lg:block h-full shrink-0 overflow-hidden border-l border-[#272735] bg-[#09090F]"
      >
        <div className="w-[min(42vw,680px)] min-w-[320px] h-full flex flex-col">
          {renderArtifactContent()}
        </div>
      </motion.aside>

      {/* ==============DESKTOP REOPEN BUTTON============ */}
      <AnimatePresence>
        {collapsed && (
          <motion.button
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 15 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCollapsed(false)}
            className="hidden lg:flex fixed right-3 top-1/2 -translate-y-1/2 z-40 items-center justify-center w-10 h-11 rounded-xl bg-[#13131D] border border-[#272735] text-[#A78BFA] hover:bg-[#8B5CF6]/15 hover:border-[#8B5CF6]/50 shadow-xl transition-colors"
            title="Open Artifact"
            aria-label="Open Artifact"
          >
            <PanelRightOpen size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ===========MOBILE REOPEN BUTTON============= */}
      <AnimatePresence>
        {!mobileOpen && (
          <motion.button
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 15 }}
            onClick={() => setMobileOpen(true)}
            className="lg:hidden fixed right-4 bottom-45 z-40 flex items-center gap-2 px-4 py-3 rounded-xl bg-[#13131D] border border-[#8B5CF6]/40 text-[#A78BFA] shadow-[0_0_20px_rgba(139,92,246,0.2)] hover:bg-[#8B5CF6]/15 transition-all"
            title="Open Artifact"
          >
            <PanelRightOpen size={17} />
            <span className="text-xs font-medium">Artifact</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ==========MOBILE ARTIFACT OVERLAY========== */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-0 z-9999 bg-[#09090F]/70 backdrop-blur-md"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-0 w-full h-full bg-[#09090F] border-l border-[#272735] flex flex-col shadow-2xl"
            >
              {renderArtifactContent(true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Artifact;
