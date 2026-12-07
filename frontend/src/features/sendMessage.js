import api from "../../utils/axios";

async function sendMessage(formData) {
  try {
    const { data } = await api.post("/api/agent/chat", formData);
    console.log("AI Response from Backend:", data);
    return data; 
  } catch (error) {
    console.error("Error sending message:", error.response?.data || error.message);
    return null;
  }
}

export default sendMessage;
