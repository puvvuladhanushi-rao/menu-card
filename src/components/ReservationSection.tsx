import React, { useState } from "react";
import { Reservation } from "../types";
import { Calendar, Users, Clock, CheckCircle, RefreshCw, Bookmark } from "lucide-react";

export default function ReservationSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("19:00");
  const [guestsCount, setGuestsCount] = useState(2);
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<Reservation | null>(null);
  const [submitError, setSubmitError] = useState("");

  const handleBookTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !date || !time) {
      setSubmitError("Please fill out all required details.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, date, time, guestsCount, notes })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to book table");
      }

      const bookedRes: Reservation = await response.json();
      setBookingSuccess(bookedRes);
      
      // Reset form
      setName("");
      setEmail("");
      setPhone("");
      setDate("");
      setNotes("");
    } catch (err: any) {
      setSubmitError(err.message || "An error occurred while transmitting your booking request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-16 bg-marble text-teak border-t border-b border-brass/20" id="reservations">
      <div className="max-w-4xl mx-auto px-6">
        {/* Title */}
        <div className="text-center mb-10">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-vermillion block mb-2 font-bold">Reserve a Spot</span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3 text-teak">Secure a Marble Table</h2>
          <p className="max-w-md mx-auto text-xs text-teak/75 font-sans leading-relaxed">
            During high hours and evenings, our tables near the windows are in high demand. Send us a request to secure your seating.
          </p>
        </div>

        {bookingSuccess ? (
          /* SUCCESS SCREEN */
          <div className="bg-marble-dim border border-brass/50 rounded-sm p-6 md:p-8 max-w-lg mx-auto text-center space-y-4 shadow-sm animate-scaleUp">
            <div className="w-12 h-12 bg-brass/20 text-brass rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            
            <div>
              <h3 className="font-serif text-xl font-bold text-teak">Reservation Requested!</h3>
              <p className="text-xs text-teak/70 mt-1 font-sans">
                We have registered your request. You can check with our counter host under your reservation ID.
              </p>
            </div>

            <div className="bg-marble p-4 rounded-sm border border-teak/10 text-left space-y-2 text-xs divide-y divide-teak/5">
              <div className="flex justify-between py-1.5 first:pt-0">
                <span className="text-teak/60 uppercase tracking-wider font-semibold font-mono text-[10px]">Booking Reference</span>
                <span className="font-mono font-bold text-teak">{bookingSuccess.id}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-teak/60 uppercase tracking-wider font-semibold font-mono text-[10px]">Guest Name</span>
                <span className="font-bold text-teak">{bookingSuccess.name}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-teak/60 uppercase tracking-wider font-semibold font-mono text-[10px]">Party Size</span>
                <span className="font-bold text-teak">{bookingSuccess.guestsCount} Guests</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-teak/60 uppercase tracking-wider font-semibold font-mono text-[10px]">Date & Time</span>
                <span className="font-bold text-teak">{bookingSuccess.date} @ {bookingSuccess.time}</span>
              </div>
              <div className="flex justify-between py-1.5 last:pb-0">
                <span className="text-teak/60 uppercase tracking-wider font-semibold font-mono text-[10px]">Current Status</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200">
                  {bookingSuccess.status}
                </span>
              </div>
            </div>

            <button
              onClick={() => setBookingSuccess(null)}
              className="w-full py-2.5 bg-teak text-cream-text hover:bg-brass hover:text-teak transition-colors rounded-sm text-xs uppercase tracking-wider font-bold"
            >
              Book Another Table
            </button>
          </div>
        ) : (
          /* RESERVATION FORM */
          <div className="bg-marble-dim border border-teak/15 rounded-sm p-6 md:p-8 max-w-2xl mx-auto shadow-sm">
            <form onSubmit={handleBookTable} className="space-y-6">
              
              {/* Row 1: Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/80 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Aditya Kumar..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-2 text-sm text-teak focus:outline-none focus:border-brass placeholder-teak/30"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/80 mb-1.5">
                    Phone Contact *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98480 XXXXX..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-2 text-sm text-teak focus:outline-none focus:border-brass placeholder-teak/30"
                  />
                </div>
              </div>

              {/* Row 2: Email & Guests Count */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/80 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="aditya@gmail.com..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-2 text-sm text-teak focus:outline-none focus:border-brass placeholder-teak/30"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/80 mb-1.5">
                    Guests Count *
                  </label>
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(parseInt(e.target.value))}
                    className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-2 text-sm text-teak focus:outline-none focus:border-brass"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                      <option key={num} value={num}>{num} Guest{num > 1 ? "s" : ""}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/80 mb-1.5">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-2 text-sm text-teak focus:outline-none focus:border-brass"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/80 mb-1.5">
                    Preferred Time *
                  </label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-2 text-sm text-teak focus:outline-none focus:border-brass"
                  >
                    {["08:00", "09:00", "11:00", "13:00", "15:00", "17:00", "18:00", "19:00", "19:30", "20:00", "20:30", "21:00"].map(t => (
                      <option key={t} value={t}>{t} {parseInt(t) >= 12 ? "PM" : "AM"}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Special Notes */}
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-teak/80 mb-1.5">
                  Special Seating Requests (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="E.g. Table by the wall, high chair for kids, celebrating a special event..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-marble border border-teak/20 rounded-sm px-3 py-2 text-xs text-teak focus:outline-none focus:border-brass placeholder-teak/30 resize-none"
                />
              </div>

              {submitError && (
                <p className="text-xs text-red-700 bg-red-100 border border-red-200 rounded p-2.5">
                  {submitError}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-teak text-cream-text hover:bg-brass hover:text-teak transition-all rounded-sm font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Booking...</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>Send Seating Request</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
