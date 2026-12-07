import { useEffect, useRef, useState } from "react";
import {
  Zap,
  MessageSquare,
  Code2,
  FileText,
  Presentation,
  Image,
  Search,
  Send,
  Paperclip,
  Mic,
  X,
} from "lucide-react";

import sendMessage from "../features/sendMessage";
import { useSelector, useDispatch } from "react-redux";
import { createConversation } from "../features/createConversation";

import {
  addConversation,
  setConversationTitle,
  setSelectedConversation,
} from "../redux/conversationSlice";

import {
  addMessage,
  setLoading,
  setArtifacts,
} from "../redux/messageSlice";

import { updateConversation } from "../features/updateConversation";

function ChatInput() {
  const [input, setInput] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("auto");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const { selectedConversation } = useSelector(
    (state) => state.conversation
  );

  const dispatch = useDispatch();

  const fileRef = useRef(null);
  const previewUrlRef = useRef(null);

  // Clean up the preview URL when the component unmounts
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    // Revoke previous image preview
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setSelectedFile(file);

    // Create preview only for images
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);

      previewUrlRef.current = url;
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  // Remove selected file
  const handleRemoveFile = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setSelectedFile(null);
    setPreviewUrl(null);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const handleSendMessage = async () => {
    const promptText = input.trim();

    if (!promptText) return;

    let conversation = selectedConversation;

    // 1. Create a new conversation if none is selected
    if (!conversation) {
      try {
        const conv = await createConversation();

        dispatch(addConversation(conv));
        dispatch(setSelectedConversation(conv));

        conversation = conv;
      } catch (error) {
        console.error("Failed to create conversation:", error);
        return;
      }
    }

    // 2. Update conversation title
    if (conversation.title === "New Chat") {
      try {
        await updateConversation({
          id: conversation?._id,
          title: promptText,
        });

        dispatch(
          setConversationTitle({
            conversationId: conversation?._id,
            title: promptText,
          })
        );
      } catch (error) {
        console.error("Failed to update conversation title:", error);
      }
    }

    // 3. Prepare FormData
    const formData = new FormData();

    formData.append("prompt", promptText);
    formData.append("conversationId", conversation?._id);
    formData.append("agent", selectedAgent.toLowerCase());

    if (selectedFile) {
      formData.append("file", selectedFile);
    }

    const userMsg = {
      _id: Date.now().toString() + "user",
      role: "user",
      content: promptText,
      createdAt: new Date().toISOString(),
    };

    dispatch(addMessage(userMsg));
    dispatch(setLoading(true));

    setInput("");

    // 4. Send message to backend
    try {
      const data = await sendMessage(formData);

      console.log("Complete API Response:", data);

      if (data) {
        const aiMsg = {
          _id: Date.now().toString() + "ai",
          role: "assistant",
          content: data.answer || "",
          images: data.images || [],
          createdAt: new Date().toISOString(),
        };

        dispatch(addMessage(aiMsg));

        // Store generated artifacts in Redux
        dispatch(setArtifacts(data.artifacts || []));

        console.log(
          "Artifacts successfully dispatched to Redux:",
          data.artifacts || []
        );

        // Clear selected file after successful sending
        handleRemoveFile();
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const agents = [
    { id: "auto", icon: Zap, label: "Auto" },
    { id: "chat", icon: MessageSquare, label: "Chat" },
    { id: "coding", icon: Code2, label: "Coding" },
    { id: "pdf", icon: FileText, label: "PDF" },
    { id: "ppt", icon: Presentation, label: "Presentation" },
    { id: "image", icon: Image, label: "Image" },
    { id: "search", icon: Search, label: "Search" },
  ];

  return (
    <div className="px-4 sm:px-6 pb-5 pt-2 shrink-0">
      <div className="max-w-3xl mx-auto">

        <div className="relative flex flex-col bg-[#13131D] border border-[#272735] rounded-2xl focus-within:border-[#8B5CF6] focus-within:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-all">

          {/* Agent Selector */}
          <div className="flex items-center gap-1.5 px-3 pt-3 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden">
            {agents.map((agent) => {
              const isActive = selectedAgent === agent.id;
              const AgentIcon = agent.icon;

              return (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgent(agent.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all whitespace-nowrap shrink-0 ${isActive
                    ? "bg-[#8B5CF6]/15 text-[#A78BFA] border border-[#8B5CF6]/30"
                    : "bg-transparent text-[#9292A5] border border-transparent hover:bg-[#272735]/50 hover:text-[#F4F4F5]"
                    }`}
                >
                  <AgentIcon size={14} />
                  {agent.label}
                </button>
              );
            })}
          </div>

          {/* Selected File Preview */}
          {selectedFile && (
            <div className="px-4 pt-4">
              <div className="relative group w-fit max-w-full">

                {/* Image Preview */}
                {selectedFile.type.startsWith("image/") && previewUrl && (
                  <div className="relative">
                    <img
                      src={previewUrl}
                      alt="Selected attachment"
                      className="h-28 w-28 sm:h-32 sm:w-32 rounded-xl object-cover border border-white/10 shadow-lg"
                    />

                    <div className="absolute inset-0 rounded-xl bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                )}

                {/* PDF Preview */}
                {selectedFile.type === "application/pdf" && (
                  <div className="flex items-center gap-3 p-3 pr-10 rounded-xl bg-[#1C1C2A] border border-white/10 max-w-[280px]">
                    <div className="flex items-center justify-center h-11 w-11 rounded-lg bg-red-500/10 shrink-0">
                      <FileText size={23} className="text-red-400" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F4F4F5] truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-[#9292A5] mt-1">
                        PDF Document · {(selectedFile.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                )}

                {/* Remove Attachment Button */}
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="absolute -top-2 -right-2 flex items-center justify-center h-7 w-7 rounded-full bg-[#272735] border border-white/20 text-white shadow-lg hover:bg-red-500 transition-colors z-10"
                  title="Remove attachment"
                >
                  <X size={15} />
                </button>

              </div>
            </div>
          )}

          {/* Message Input */}
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything..."
            rows={1}
            className="w-full bg-transparent text-[#F4F4F5] placeholder-[#9292A5] text-[14.5px] px-4 pt-4 pb-12 resize-none outline-none max-h-40 scrollbar-thin scrollbar-thumb-[#272735]"
            style={{ minHeight: "56px" }}
          />

          {/* Bottom Actions */}
          <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">

            <div className="flex items-center gap-1">

              <input
                type="file"
                accept=".pdf,image/*"
                hidden
                ref={fileRef}
                onChange={handleFileChange}
              />

              {/* Attach File */}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="p-2 rounded-lg text-[#9292A5] hover:text-[#A78BFA] hover:bg-[#09090F] transition-colors"
                title="Attach file"
              >
                <Paperclip size={17} />
              </button>

              {/* Voice */}
              <button
                type="button"
                className="p-2 rounded-lg text-[#9292A5] hover:text-[#A78BFA] hover:bg-[#09090F] transition-colors"
                title="Voice"
              >
                <Mic size={17} />
              </button>

            </div>

            {/* Send Button */}
            <button
              type="button"
              onClick={handleSendMessage}
              disabled={!input.trim()}
              className={`flex items-center justify-center w-9 h-9 rounded-xl transition-all ${input.trim()
                ? "bg-[#8B5CF6] text-white hover:bg-[#7c4ff0] shadow-[0_0_16px_rgba(139,92,246,0.5)]"
                : "bg-[#13131D] text-[#9292A5] border border-[#272735] cursor-not-allowed"
                }`}
            >
              <Send size={16} />
            </button>

          </div>
        </div>

        <p className="text-center text-[11px] text-[#9292A5] mt-2">
          NivanAI can make mistakes. Verify important info.
        </p>

      </div>
    </div>
  );
}

export default ChatInput;
