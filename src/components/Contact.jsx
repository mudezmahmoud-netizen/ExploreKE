import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { MapPin, MessageCircle, Mail, Send, Clock } from "lucide-react";

function Contact() {
  const [formData, setFormData] = useState({
    fullName: "",
    contact: "",
    topic: "Trip planning help",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setSubmitted(false);

    try {
      await addDoc(collection(db, "contactMessages"), {
        fullName: formData.fullName.trim(),
        contact: formData.contact.trim(),
        topic: formData.topic,
        message: formData.message.trim(),
        status: "new",
        createdAt: serverTimestamp(),
      });

      setSubmitted(true);

      setFormData({
        fullName: "",
        contact: "",
        topic: "Trip planning help",
        message: "",
      });
    } catch (error) {
      console.error("Contact form error:", error);
      setError("Sorry, we couldn't send your message. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  const contactCards = [
    {
      icon: MapPin,
      title: "Visit our Nairobi studio",
      description: "Kilimani, Argwings Kodhek Road",
      extra: "Monday – Saturday, 8am – 6pm",
      iconClass: "bg-[#edf5ef] text-[#075f54]",
    },
    {
      icon: MessageCircle,
      title: "WhatsApp concierge",
      description: "Get assistance with your travel plans.",
      extra: "+254 700 123 456",
      iconClass: "bg-[#f8eee8] text-[#b85c38]",
    },
    {
      icon: Mail,
      title: "Host & guide partnerships",
      description: "Interested in listing your property or activity?",
      extra: "hosts@exploreke.co.ke",
      iconClass: "bg-[#edf5ef] text-[#075f54]",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f8faf8]">
      <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-8 lg:px-12">
        {/* Page Heading */}
        <section className="mb-12 max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85c38]">
            Get in touch
          </span>

          <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-[#173e34] md:text-5xl">
            Let's plan something
            <span className="text-[#075f54]"> beautiful.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600">
            Whether you're planning your next Kenyan adventure, need help with a
            booking, or want to work with us, we'd love to hear from you.
          </p>
        </section>

        {/* Contact Layout */}
        <section className="grid items-start gap-8 lg:grid-cols-12">
          {/* Contact Information */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#173e34]">
                We're here to help
              </h2>

              <p className="mt-3 text-sm leading-7 text-gray-600">
                Have a question or need a little guidance? Reach out to our team
                and let's make your travel experience easier.
              </p>
            </div>

            <div className="space-y-4">
              {contactCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="flex gap-4 rounded-2xl border border-[#e8eee9] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${card.iconClass}`}
                    >
                      <Icon size={21} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-[#173e34]">
                        {card.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-gray-600">
                        {card.description}
                      </p>

                      <p className="mt-2 text-sm font-semibold text-[#075f54]">
                        {card.extra}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#edf5ef] p-6">
              <div className="flex items-center gap-2 text-[#075f54]">
                <Clock size={19} />
                <h3 className="font-semibold">We're available</h3>
              </div>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                Our team is ready to help you discover destinations, explore
                activities and plan memorable trips across Kenya.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-2xl border border-[#e8eee9] bg-white p-6 shadow-sm md:p-9 lg:col-span-7">
            <div className="mb-7">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#b85c38]">
                Send a message
              </span>

              <h2 className="mt-2 font-serif text-2xl font-bold text-[#173e34] md:text-3xl">
                How can we help you?
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Fill in the details below and tell us what you need.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#173e34]">
                    Full name
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Your full name"
                    required
                    className="w-full rounded-xl border border-[#e0e8e1] bg-[#fcfdfc] px-4 py-3 text-sm outline-none transition focus:border-[#075f54] focus:ring-2 focus:ring-[#075f54]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#173e34]">
                    Email or WhatsApp
                  </label>

                  <input
                    type="text"
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    placeholder="Your email or phone number"
                    required
                    className="w-full rounded-xl border border-[#e0e8e1] bg-[#fcfdfc] px-4 py-3 text-sm outline-none transition focus:border-[#075f54] focus:ring-2 focus:ring-[#075f54]/10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#173e34]">
                  What can we help you with?
                </label>

                <select
                  name="topic"
                  value={formData.topic}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#e0e8e1] bg-[#fcfdfc] px-4 py-3 text-sm outline-none transition focus:border-[#075f54] focus:ring-2 focus:ring-[#075f54]/10"
                >
                  <option>Trip planning help</option>
                  <option>Resident rate verification</option>
                  <option>List a Kenyan stay or activity</option>
                  <option>General feedback</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#173e34]">
                  Your message
                </label>

                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Tell us a little more about what you need..."
                  required
                  className="w-full resize-none rounded-xl border border-[#e0e8e1] bg-[#fcfdfc] px-4 py-3 text-sm outline-none transition focus:border-[#075f54] focus:ring-2 focus:ring-[#075f54]/10"
                />
              </div>

              {submitted && (
                <div className="rounded-xl border border-[#c9dfd0] bg-[#edf5ef] px-4 py-3 text-sm text-[#075f54]">
                  Thank you for reaching out! This form is currently in
                  demonstration mode. Your message has not yet been sent.
                </div>
              )}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-3 rounded-full bg-[#075f54] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#173e34] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send message"}
                <Send size={17} />
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Contact;
