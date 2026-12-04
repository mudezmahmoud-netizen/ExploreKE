import { useState } from "react";
import { MapPin, MessageSquare, Mail, Send } from "lucide-react";

function About() {
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    topic: "Trip planning help",
    message: "",
  });

  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    setSuccess("Thank you! Your message has been received.");

    setFormData({
      name: "",
      contact: "",
      topic: "Trip planning help",
      message: "",
    });
  };

  return (
    <main className="bg-[#f5f9f8]">
      {/* ABOUT HERO */}
      <section className="border-b border-[#e3ebe4] px-5 py-8 md:px-8">
        <div className="mx-auto grid max-w-[1440px] items-center gap-6 lg:grid-cols-2">
          {/* INTRODUCTION */}
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#a36d45]">
              About ExploreKE
            </span>

            <h1 className="mt-3 max-w-xl font-serif text-4xl font-bold leading-tight text-[#263b30] sm:text-5xl">
              Built in Nairobi for travelers exploring home.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-[#87938b]">
              ExploreKE makes it simple for Kenyan locals and residents to
              discover seasonal destinations, verify resident-rate stays in KES,
              and plan road or flight circuits without juggling ten different
              tabs.
            </p>

            {/* STATISTICS */}
            <div className="mt-6 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-[#dce9df] bg-[#edf5ef] p-3">
                <h3 className="font-serif text-xl font-bold text-[#075f54]">
                  47
                </h3>
                <p className="text-[10px] text-[#87938b]">Counties covered</p>
              </div>

              <div className="rounded-xl border border-[#dce9df] bg-[#edf5ef] p-3">
                <h3 className="font-serif text-xl font-bold text-[#075f54]">
                  180+
                </h3>
                <p className="text-[10px] text-[#87938b]">Resident stays</p>
              </div>

              <div className="rounded-xl border border-[#dce9df] bg-[#edf5ef] p-3">
                <h3 className="font-serif text-xl font-bold text-[#075f54]">
                  M-Pesa
                </h3>
                <p className="text-[10px] text-[#87938b]">Instant checkout</p>
              </div>
            </div>
          </div>

          {/* LANDSCAPE IMAGE */}
          <div className="h-[280px] overflow-hidden rounded-xl md:h-[350px]">
            <img
              src="/images\Kenyan savannah landscape.jpeg"
              alt="Kenyan savannah landscape"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="px-5 py-12 md:px-8">
        <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-[0.85fr_1.15fr]">
          {/* CONTACT INFORMATION */}
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#a36d45]">
              Get in touch
            </span>

            <h2 className="mt-2 font-serif text-3xl font-bold text-[#263b30]">
              Talk to our Nairobi team
            </h2>

            <p className="mt-2 max-w-md text-xs leading-6 text-[#87938b]">
              Need help adjusting a booking, verifying a Kenyan resident rate,
              or listing your property? Reach us directly.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-[#e0e9e2] bg-white p-4">
                <MapPin className="shrink-0 text-[#075f54]" size={19} />
                <div>
                  <h3 className="text-xs font-bold text-[#263b30]">
                    Nairobi Studio
                  </h3>
                  <p className="mt-1 text-[10px] text-[#87938b]">
                    Kilimani, Argwings Kodhek Rd · Mon-Sat 8am-5pm
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#e0e9e2] bg-white p-4">
                <MessageSquare className="shrink-0 text-[#075f54]" size={19} />
                <div>
                  <h3 className="text-xs font-bold text-[#263b30]">
                    WhatsApp Concierge
                  </h3>
                  <p className="mt-1 text-[10px] text-[#87938b]">
                    +254 788 123 456
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#e0e9e2] bg-white p-4">
                <Mail className="shrink-0 text-[#075f54]" size={19} />
                <div>
                  <h3 className="text-xs font-bold text-[#263b30]">
                    Host & Guide Partnerships
                  </h3>
                  <p className="mt-1 text-[10px] text-[#87938b]">
                    hosts@exploreke.co.ke
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CONTACT FORM */}
          <div className="rounded-xl border border-[#e0e9e2] bg-white p-5 md:p-6">
            <h3 className="font-serif text-xl font-semibold text-[#263b30]">
              Send us a message
            </h3>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[11px] font-medium text-[#52675a]">
                    Full name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    required
                    className="w-full rounded-lg border border-[#dce6dd] px-3 py-3 text-xs outline-none focus:border-[#075f54]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-medium text-[#52675a]">
                    Email or WhatsApp
                  </label>
                  <input
                    type="text"
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    placeholder="Your email or phone"
                    required
                    className="w-full rounded-lg border border-[#dce6dd] px-3 py-3 text-xs outline-none focus:border-[#075f54]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-medium text-[#52675a]">
                  Topic
                </label>
                <select
                  name="topic"
                  value={formData.topic}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[#dce6dd] bg-white px-3 py-3 text-xs outline-none focus:border-[#075f54]"
                >
                  <option>Trip planning help</option>
                  <option>Accommodation enquiry</option>
                  <option>Booking assistance</option>
                  <option>Host partnership</option>
                  <option>General enquiry</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-medium text-[#52675a]">
                  Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your upcoming trip or question..."
                  required
                  rows={4}
                  className="w-full resize-none rounded-lg border border-[#dce6dd] px-3 py-3 text-xs outline-none focus:border-[#075f54]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#075f54] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#06483f]"
              >
                Send message
                <Send size={14} />
              </button>

              {success && (
                <p className="text-xs font-medium text-[#075f54]">{success}</p>
              )}
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default About;
