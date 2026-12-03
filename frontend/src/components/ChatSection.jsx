import Nav from "./Nav";
import MessageSection from "./MessageSection";
import ChatInput from "./ChatInput";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { getMessages } from "../features/getMesseges";
import { setMessages, setArtifacts } from "../redux/messageSlice";

function ChatSection({ sidebarCollapsed }) {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { isLoading } = useSelector((state) => state.message);
  const dispatch = useDispatch();

  useEffect(() => {
    const getMesg = async () => {
      if (isLoading) return;
      if (selectedConversation?._id) {
        try {
          const data = await getMessages(selectedConversation._id);
          // Restore conversation messages
          dispatch(setMessages(data));

          // Extract artifacts saved inside assistant messages
          const conversationArtifacts = data.flatMap(
            (message) => message.artifacts || [],
          );

          // keep the latest generated artifact.
          const latestArtifact = conversationArtifacts.slice(-1);
          dispatch(setArtifacts(latestArtifact));

          console.log("Restored conversation messages:", data);
          console.log("Restored artifacts:", latestArtifact);
        } catch (error) {
          console.error("Failed to fetch messages:", error);
        }
      } else {
        dispatch(setMessages([]));
        // Clear artifacts when starting a new conversation
        dispatch(setArtifacts([]));
      }
    };

    getMesg();
  }, [selectedConversation?._id, dispatch, isLoading]);

  return (
    <div
      className={` flex-1 flex flex-col h-full min-w-0 bg-[#09090F] relative transition-all duration-300 ease-in-out ${sidebarCollapsed ? "lg:pl-17" : "lg:pl-65"}`}
    >
      <Nav />
      <MessageSection />
      <ChatInput />
    </div>
  );
}

export default ChatSection;
