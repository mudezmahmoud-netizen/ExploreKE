import { useState, useRef, useEffect } from "react";

import {
  Bot,
  Send,
  User,
  Sparkles,
  LoaderCircle,
  MapPin,
  Wallet,
  Hotel,
  Plane,
  Trash2,
  Star,
  CalendarDays,
} from "lucide-react";

import { sendAIMessage } from "../services/aiAssistant";
import { useBooking } from "../context/BookingContext";

const assistantModes = [
  { value: "chat", label: "Travel Assistant", icon: MapPin },
  { value: "trip_plan", label: "Trip Planner", icon: Plane },
  {
    value: "recommendations",
    label: "Accommodation",
    icon: Hotel,
  },
  { value: "budget", label: "Budget Assistant", icon: Wallet },
];

const suggestions = [
  "What are the best places to visit in Kenya?",
  "Plan a 3-day trip to Mombasa.",
  "Help me plan a trip with KES 20,000.",
];

const welcomeMessage = {
  role: "assistant",
  content:
    "Hello! Welcome to ExploreKE AI. I'm your Kenyan travel assistant. Where would you like to explore today?",
};

const formatPrice = (price) => {
  if (price === null || price === undefined || price === "") {
    return "Price not specified";
  }

  const numericPrice =
    typeof price === "number"
      ? price
      : Number(String(price).replace(/[^\d.]/g, ""));

  if (!Number.isFinite(numericPrice)) {
    return String(price);
  }

  return `KES ${numericPrice.toLocaleString("en-KE")}`;
};

function AccommodationRecommendationCard({ stay, onBook }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e3eae3] bg-white shadow-sm transition hover:shadow-md">
      {/* Property Image */}
      <div className="relative h-48 bg-[#edf3ee]">
        {stay.image ? (
          <img
            src={stay.image}
            alt={stay.name}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#00515A]">
            <Hotel size={45} />
          </div>
        )}

        {stay.label && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#00515A] shadow">
            {stay.label}
          </span>
        )}

        {stay.isAvailable === true && (
          <span className="absolute right-3 top-3 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
            Listed as available
          </span>
        )}
      </div>

      {/* Property Details */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold text-[#173e34]">{stay.name}</h3>

          {stay.rating !== null &&
            stay.rating !== undefined &&
            stay.rating !== "" && (
              <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-amber-600">
                <Star size={15} fill="currentColor" />
                {stay.rating}
              </span>
            )}
        </div>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
          <MapPin size={15} className="shrink-0" />
          {stay.location || "Location not specified"}
        </p>

        {stay.category && (
          <p className="mt-2 text-xs font-medium uppercase tracking-wide text-[#A23E18]">
            {stay.category}
          </p>
        )}

        {stay.description && (
          <p className="mt-3 text-sm leading-6 text-gray-600">
            {stay.description}
          </p>
        )}

        {/* AI Recommendation Reason */}
        {stay.reason && (
          <div className="mt-4 rounded-xl bg-[#f2f7f3] p-3">
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-[#00515A]">
              Why we recommend it
            </p>

            <p className="text-sm leading-6 text-gray-600">{stay.reason}</p>
          </div>
        )}

        {/* Price and Booking */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <div>
            <p className="text-xs text-gray-400">Nightly price</p>

            <p className="text-lg font-bold text-[#00515A]">
              {formatPrice(stay.price)}
            </p>
          </div>

          <button
            onClick={() => onBook(stay)}
            disabled={!stay.id || stay.isAvailable !== true}
            className="flex items-center gap-2 rounded-xl bg-[#00515A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#003e45] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CalendarDays size={17} />
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

function AIAssistant() {
  const { openBooking } = useBooking();

  const [assistantType, setAssistantType] = useState("chat");

  const [messages, setMessages] = useState([welcomeMessage]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Clear the current conversation
  const handleClearChat = () => {
    if (loading) return;

    setMessages([welcomeMessage]);
    setInput("");
    setError("");
  };

  // Send a message with recent conversation context
  const handleSend = async (message = input) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    const selectedMode = assistantType;

    // Keep recent conversation history for Gemini.
    // The total request must remain within the backend's
    // existing 5000-character message limit.
    const previousMessages = messages
      .filter((item) => item.content !== welcomeMessage.content)
      .slice(-8);

    const conversationHistory = previousMessages
      .map((item) => {
        const speaker = item.role === "user" ? "User" : "ExploreKE AI";

        return `${speaker}: ${item.content}`;
      })
      .join("\n\n");

    const contextBudget = Math.max(0, 4500 - trimmedMessage.length);

    const limitedHistory = conversationHistory.slice(-contextBudget);

    const contextualMessage = limitedHistory
      ? `Previous conversation:\n${limitedHistory}\n\nCurrent user message:\n${trimmedMessage}`
      : trimmedMessage;

    setInput("");
    setError("");

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: trimmedMessage,
      },
    ]);

    setLoading(true);

    try {
      const data = await sendAIMessage(contextualMessage, selectedMode);

      if (!data.reply) {
        throw new Error("The AI assistant returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,

          // Preserve structured accommodation recommendations.
          recommendations:
            selectedMode === "recommendations" &&
            Array.isArray(data.recommendations)
              ? data.recommendations
              : [],
        },
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Open the existing shared BookingForm.
  const handleBookAccommodation = (stay) => {
    if (!stay || !stay.id) {
      setError("This accommodation could not be selected. Please try again.");
      return;
    }

    openBooking(stay);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9f6] px-4 py-8 text-[#173e34] sm:px-6">
      <div className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#e3eae3] bg-white shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 bg-[#00515A] px-5 py-5 text-white sm:px-7">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/15 p-3">
              <Sparkles size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold sm:text-2xl">ExploreKE AI</h1>

              <p className="mt-1 text-sm text-white/75">
                Your intelligent Kenyan travel companion
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClearChat}
              disabled={loading || messages.length === 1}
              className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-40"
              title="Clear conversation"
            >
              <Trash2 size={15} />
              <span className="hidden sm:inline">Clear Chat</span>
            </button>

            <span className="hidden items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs sm:flex">
              <span className="h-2 w-2 rounded-full bg-green-300" />
              AI Assistant
            </span>
          </div>
        </div>

        {/* Assistant Mode */}
        <div className="border-b border-gray-100 px-5 py-5 sm:px-7">
          <label className="mb-2 block text-sm font-semibold">
            Choose your assistant
          </label>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {assistantModes.map((mode) => {
              const Icon = mode.icon;
              const active = assistantType === mode.value;

              return (
                <button
                  key={mode.value}
                  onClick={() => {
                    setAssistantType(mode.value);
                    setError("");
                  }}
                  disabled={loading}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    active
                      ? "border-[#00515A] bg-[#00515A]/10 text-[#00515A]"
                      : "border-gray-200 text-gray-600 hover:border-[#00515A]"
                  }`}
                >
                  <Icon size={17} />
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex min-h-[420px] flex-1 flex-col gap-5 overflow-y-auto bg-[#fbfcfa] px-4 py-6 sm:px-7">
          {messages.map((message, index) => {
            const isUser = message.role === "user";

            const hasRecommendations =
              !isUser &&
              Array.isArray(message.recommendations) &&
              message.recommendations.length > 0;

            return (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  isUser ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`shrink-0 rounded-full p-2 ${
                    isUser
                      ? "bg-[#A23E18] text-white"
                      : "bg-[#00515A] text-white"
                  }`}
                >
                  {isUser ? <User size={18} /> : <Bot size={18} />}
                </div>

                <div
                  className={`min-w-0 ${
                    hasRecommendations
                      ? "w-full max-w-full"
                      : "max-w-[85%] sm:max-w-[75%]"
                  }`}
                >
                  {/* Message Text */}
                  <div
                    className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm ${
                      isUser
                        ? "rounded-tr-none bg-[#00515A] text-white"
                        : "rounded-tl-none border border-gray-100 bg-white text-gray-700"
                    }`}
                  >
                    {message.content}
                  </div>

                  {/* Accommodation Recommendation Cards */}
                  {hasRecommendations && (
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {message.recommendations.map((stay) => (
                        <AccommodationRecommendationCard
                          key={stay.id}
                          stay={stay}
                          onBook={handleBookAccommodation}
                        />
                      ))}
                    </div>
                  )}

                  {/* No matching properties */}
                  {!isUser &&
                    Array.isArray(message.recommendations) &&
                    message.recommendations.length === 0 &&
                    assistantType === "recommendations" &&
                    message.content !== welcomeMessage.content && (
                      <div className="mt-3 rounded-xl border border-gray-100 bg-white p-4 text-sm text-gray-500">
                        No matching available accommodations were found for this
                        request. Try another destination or budget.
                      </div>
                    )}
                </div>
              </div>
            );
          })}

          {/* Loading Indicator */}
          {loading && (
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-[#00515A] p-2 text-white">
                <Bot size={18} />
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm text-gray-500 shadow-sm">
                <LoaderCircle size={17} className="animate-spin" />
                ExploreKE AI is thinking...
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <p className="font-semibold">Unable to process your request</p>

              <p className="mt-1">{error}</p>

              <button
                onClick={() =>
                  handleSend(
                    messages[messages.length - 1]?.role === "user"
                      ? messages[messages.length - 1].content
                      : "",
                  )
                }
                disabled={loading}
                className="mt-2 font-semibold underline disabled:opacity-50"
              >
                Try again
              </button>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        {messages.length === 1 && (
          <div className="border-t border-gray-100 px-5 py-4 sm:px-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Try asking
            </p>

            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSend(suggestion)}
                  disabled={loading}
                  className="rounded-full border border-[#dce7e2] bg-white px-3 py-2 text-left text-xs text-[#00515A] transition hover:border-[#00515A] hover:bg-[#00515A]/5 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Input */}
        <div className="border-t border-gray-100 bg-white p-4 sm:px-7 sm:py-5">
          <div className="flex items-end gap-3 rounded-2xl border border-gray-200 bg-[#fbfcfa] p-2 focus-within:border-[#00515A]">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask ExploreKE AI anything about travelling in Kenya..."
              rows={2}
              maxLength={5000}
              disabled={loading}
              className="max-h-32 min-h-[48px] flex-1 resize-none bg-transparent px-3 py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 disabled:opacity-60"
            />

            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="mb-1 rounded-xl bg-[#00515A] p-3 text-white transition hover:bg-[#003e45] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              {loading ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <Send size={19} />
              )}
            </button>
          </div>

          <p className="mt-3 text-center text-xs text-gray-400">
            ExploreKE AI can make mistakes. Always confirm travel prices and
            availability before booking.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AIAssistant;
