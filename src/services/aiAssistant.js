import { auth } from "../firebase";

// Live ExploreKE AI backend on Render
const AI_API_URL = (
  import.meta.env.VITE_AI_API_URL || "https://exploreke-ai-backend.onrender.com"
).replace(/\/$/, "");

/**
 * Send an authenticated request to the ExploreKE AI backend.
 */
export const sendAIMessage = async (message, assistantType = "chat") => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in to use the AI travel assistant.");
  }

  if (typeof message !== "string" || !message.trim()) {
    throw new Error("Please enter a message.");
  }

  if (message.length > 5000) {
    throw new Error("Your message is too long. Maximum is 5000 characters.");
  }

  const allowedTypes = ["chat", "trip_plan", "recommendations", "budget"];

  if (!allowedTypes.includes(assistantType)) {
    throw new Error("Invalid AI assistant mode.");
  }

  try {
    const token = await user.getIdToken();

    const response = await fetch(`${AI_API_URL}/api/assistant`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        message: message.trim(),
        assistantType,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.error || "The AI assistant could not process your request.",
      );
    }

    if (!data.success || typeof data.reply !== "string") {
      throw new Error("The AI assistant returned an invalid response.");
    }

    return data;
  } catch (error) {
    console.error("ExploreKE AI Service Error:", error);

    throw new Error(
      error.message || "Unable to connect to the ExploreKE AI server.",
    );
  }
};
