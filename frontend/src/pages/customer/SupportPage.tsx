import { useState } from "react";

export default function SupportPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Your message has been submitted! Our team will contact you soon.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 py-14 px-4">

      {/* HEADER */}
      <div className="max-w-3xl mx-auto text-center mb-16">
        <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight">
          Need Help?
        </h1>
        <p className="text-gray-600 text-lg mt-3">
          Our support team is always here for you.
        </p>
      </div>

      {/* CONTACT OPTIONS */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 mb-20">

        {/* CALL */}
        <div className="bg-white shadow-lg rounded-3xl p-8 border border-gray-200 text-center hover:shadow-2xl hover:-translate-y-1 transition-all group">
          <div className="text-orange-600 text-6xl mb-4 group-hover:scale-110 transition-transform">
            📞
          </div>
          <h3 className="text-2xl font-bold text-gray-900">Call Us</h3>
          <p className="text-gray-600 mt-2 text-lg">+91 98765 43210</p>
          <p className="text-gray-400 text-sm mt-2">Available 9 AM – 10 PM</p>
        </div>

        {/* WHATSAPP */}
        <div className="bg-white shadow-lg rounded-3xl p-8 border border-gray-200 text-center hover:shadow-2xl hover:-translate-y-1 transition-all group">
          <div className="text-green-600 text-6xl mb-4 group-hover:scale-110 transition-transform">
            💬
          </div>
          <h3 className="text-2xl font-bold text-gray-900">WhatsApp</h3>
          <p className="text-gray-600 mt-2 text-lg">Instant chat support</p>

          <a
            href="https://wa.me/919876543210"
            target="_blank"
            className="mt-5 inline-block px-6 py-3 bg-green-600 text-white rounded-xl shadow hover:bg-green-700 hover:shadow-xl text-lg"
          >
            Chat Now
          </a>
        </div>

        {/* EMAIL */}
        <div className="bg-white shadow-lg rounded-3xl p-8 border border-gray-200 text-center hover:shadow-2xl hover:-translate-y-1 transition-all group">
          <div className="text-blue-600 text-6xl mb-4 group-hover:scale-110 transition-transform">
            📧
          </div>
          <h3 className="text-2xl font-bold text-gray-900">Email Us</h3>
          <p className="text-gray-600 mt-2 text-lg">support@bikerental.com</p>
          <p className="text-gray-400 text-sm mt-2">Replies within 24 hours</p>
        </div>
      </div>

      {/* FORM + FAQ IN ONE ROW */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">

        {/* LEFT: FORM */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Send a Message
          </h2>

          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Name */}
            <div className="relative">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="peer w-full border border-gray-300 rounded-xl px-4 py-3 bg-gray-50 focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
              />
              <label className="absolute left-4 top-3 text-gray-500 bg-white px-1 rounded peer-focus:-top-2 peer-focus:text-xs peer-focus:text-orange-600 transition-all">
                Name
              </label>
            </div>

            {/* Email */}
            <div className="relative">
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="peer w-full border border-gray-300 rounded-xl px-4 py-3 bg-gray-50 focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
              />
              <label className="absolute left-4 top-3 text-gray-500 bg-white px-1 rounded peer-focus:-top-2 peer-focus:text-xs peer-focus:text-orange-600 transition-all">
                Email Address
              </label>
            </div>

            {/* Message */}
            <div className="relative">
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
                className="peer w-full border border-gray-300 rounded-xl px-4 py-3 bg-gray-50 focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
              ></textarea>
              <label className="absolute left-4 top-3 text-gray-500 bg-white px-1 rounded peer-focus:-top-2 peer-focus:text-xs peer-focus:text-orange-600 transition-all">
                Your Message
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-orange-600 text-white rounded-xl text-lg font-semibold hover:bg-orange-700 shadow-md hover:shadow-xl transition"
            >
              Submit
            </button>
          </form>
        </div>

        {/* RIGHT: FAQ */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">FAQs</h2>

          <div className="space-y-4">

            <details className="group bg-gray-50 border border-gray-200 p-5 rounded-xl shadow-sm">
              <summary className="cursor-pointer text-lg font-semibold text-gray-800 group-open:text-orange-600 flex justify-between items-center">
                <span>How do I cancel a booking?</span>
                <span className="transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="text-gray-600 mt-3">
                Go to <b>My Bookings</b> → Select booking → Click <b>Cancel</b>.
              </p>
            </details>

            <details className="group bg-gray-50 border border-gray-200 p-5 rounded-xl shadow-sm">
              <summary className="cursor-pointer text-lg font-semibold text-gray-800 group-open:text-orange-600 flex justify-between items-center">
                <span>How do I contact support?</span>
                <span className="transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="text-gray-600 mt-3">
                You can call, WhatsApp, or email us anytime.
              </p>
            </details>

            <details className="group bg-gray-50 border border-gray-200 p-5 rounded-xl shadow-sm">
              <summary className="cursor-pointer text-lg font-semibold text-gray-800 group-open:text-orange-600 flex justify-between items-center">
                <span>What if the bike breaks down?</span>
                <span className="transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="text-gray-600 mt-3">
                Contact us immediately — we will arrange a replacement or repair help.
              </p>
            </details>

          </div>
        </div>
      </div>
    </div>
  );
}
