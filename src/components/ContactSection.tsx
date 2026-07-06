import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle, RefreshCw } from "lucide-react";

export default function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("General Feedback");
  const [message, setMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleSubmitMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      setSubmitError("Please fill out all required fields.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message })
      });

      if (!response.ok) {
        throw new Error("Failed to transmit message");
      }

      setSubmitSuccess(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err: any) {
      setSubmitError(err.message || "An error occurred while submitting your message.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-16 bg-marble text-teak" id="visit">
      <div className="max-w-6xl mx-auto px-6">
        {/* Title */}
        <div className="text-center mb-12">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-vermillion block mb-2 font-bold">Visit & Contact</span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-teak mb-4">Pull up a Chair</h2>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          {/* Card left: Info & Details */}
          <div className="space-y-6">
            <div className="bg-marble-dim border border-brass/35 rounded-sm p-6 space-y-4">
              <h3 className="font-serif text-lg font-bold text-teak flex items-center gap-2 mb-2">
                <ClockIcon />
                <span>Café Hours</span>
              </h3>
              <div className="divide-y divide-teak/10 text-sm font-sans space-y-2.5">
                <div className="flex justify-between py-1.5 first:pt-0">
                  <span className="font-medium">Monday – Friday</span>
                  <span className="font-mono text-xs font-semibold">7:30 AM – 10:30 PM</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="font-medium">Saturday</span>
                  <span className="font-mono text-xs font-semibold">7:30 AM – 11:00 PM</span>
                </div>
                <div className="flex justify-between py-1.5 last:pb-0">
                  <span className="font-medium">Sunday</span>
                  <span className="font-mono text-xs font-semibold">8:00 AM – 10:30 PM</span>
                </div>
              </div>
            </div>

            <div className="bg-marble-dim border border-brass/35 rounded-sm p-6 space-y-4">
              <h3 className="font-serif text-lg font-bold text-teak flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-vermillion" />
                <span>Find Us Near Abids</span>
              </h3>
              <p className="text-sm text-teak/80 font-sans leading-relaxed">
                12-2-417, Corner of Residency Road<br />
                Near Old Clock Tower, Abids<br />
                Hyderabad, Telangana 500001
              </p>
              
              <div className="pt-2 flex flex-col gap-2 text-xs font-sans text-teak/75">
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-brass" />
                  <span>Phone: <strong>+91 40 4567 8899</strong></span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-brass" />
                  <span>Email: <strong>hello@nizamsiranicafe.example</strong></span>
                </p>
              </div>
            </div>
          </div>

          {/* Card right: Message Form */}
          <div className="bg-marble-dim border border-teak/15 rounded-sm p-6 md:p-8">
            <h3 className="font-serif text-lg font-bold text-teak mb-4">Send us Feedback</h3>
            
            {submitSuccess ? (
              <div className="text-center py-8 space-y-3 animate-fadeIn">
                <div className="w-10 h-10 bg-brass/20 text-brass rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <h4 className="font-serif font-bold text-teak text-base">Feedback Received!</h4>
                <p className="text-xs text-teak/70 font-sans max-w-[30ch] mx-auto">
                  Adab! Thank you for writing to Nizam's. We read every customer feedback.
                </p>
                <button
                  onClick={() => setSubmitSuccess(false)}
                  className="px-4 py-1.5 bg-teak text-cream-text hover:bg-brass hover:text-teak text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors mt-2"
                >
                  Write Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitMessage} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold tracking-wider text-teak/70 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Devendra..."
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-1.5 text-xs text-teak focus:outline-none focus:border-brass placeholder-teak/30"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold tracking-wider text-teak/70 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="deven@outlook.com..."
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-1.5 text-xs text-teak focus:outline-none focus:border-brass placeholder-teak/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold tracking-wider text-teak/70 mb-1">
                    Subject *
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-1.5 text-xs text-teak focus:outline-none focus:border-brass"
                  >
                    <option value="General Feedback">General Feedback</option>
                    <option value="Franchise Opportunity">Franchise Opportunity</option>
                    <option value="Bulk Order inquiry">Bulk Order / Party Catering</option>
                    <option value="Chef Complaint">Quality or Staff Feedback</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold tracking-wider text-teak/70 mb-1">
                    Your Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your query or feedback here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-2 text-xs text-teak focus:outline-none focus:border-brass placeholder-teak/30 resize-none"
                  />
                </div>

                {submitError && (
                  <p className="text-xs text-red-700 bg-red-100 border border-red-200 rounded p-2">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-teak text-cream-text hover:bg-brass hover:text-teak transition-colors py-2.5 rounded-sm font-semibold uppercase tracking-wider text-xs flex items-center justify-center gap-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Transmitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// Custom clock icon
function ClockIcon() {
  return (
    <svg className="w-5 h-5 text-vermillion" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
