import React, { useState } from 'react';
import { toast } from 'react-toastify';

export default function ContactUs() {
  const [form, setForm] = useState({ subject: '', message: '', type: 'general' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    setSending(true);
    await new Promise(r => setTimeout(r, 1000));
    setSending(false);
    toast.success('Message sent! We\'ll get back to you soon.');
    setForm({ subject: '', message: '', type: 'general' });
  };

  const contacts = [
    { icon: 'fa-phone', label: 'Warden Office', value: '+91 79 2630 0000', sub: 'Mon–Sat, 9AM–6PM' },
    { icon: 'fa-envelope', label: 'Email Support', value: 'admin@hostel.edu', sub: 'Response within 24hrs' },
    { icon: 'fa-location-dot', label: 'Office Location', value: 'Ground Floor, Main Block', sub: 'Sunrise Hostel Campus' },
    { icon: 'fa-clock', label: 'Emergency Contact', value: '+91 99999 11111', sub: 'Available 24/7' },
  ];

  const faqs = [
    { q: 'How long does it take to resolve a complaint?', a: 'Most complaints are addressed within 24–48 hours. High-priority issues like water and electricity are resolved the same day.' },
    { q: 'Can I edit or withdraw a complaint?', a: 'Once submitted, complaints cannot be edited but you can contact the warden office to withdraw them.' },
    { q: 'How do I follow up on my complaint?', a: 'You can check the status in "My Complaints" anytime. Admin notes will appear there when action is taken.' },
    { q: 'What if my complaint is rejected?', a: 'The admin will add a note explaining why. You may re-submit with more details or visit the warden office.' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>Contact Us</h1>
        <p className="text-slate-500 text-sm mt-1">Reach out to the hostel administration for any assistance</p>
      </div>

      {/* Contact cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in-up delay-100">
        {contacts.map(c => (
          <div key={c.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 text-center hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: 'linear-gradient(135deg, #e0f2fe, #ede9fe)' }}>
              <i className={`fa-solid ${c.icon} text-sky-600`} />
            </div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{c.label}</p>
            <p className="text-sm font-bold text-slate-900 mt-1" style={{ fontFamily: 'var(--font-display)' }}>{c.value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Contact form */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in-up delay-200">
          <h2 className="text-base font-semibold text-slate-800 mb-5" style={{ fontFamily: 'var(--font-display)' }}>Send a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Message Type</label>
              <div className="flex gap-2">
                {[
                  { val: 'general', label: 'General' },
                  { val: 'complaint', label: 'Complaint' },
                  { val: 'feedback', label: 'Feedback' },
                ].map(t => (
                  <button type="button" key={t.val} onClick={() => setForm(p => ({ ...p, type: t.val }))}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium border-2 transition-all ${form.type === t.val ? 'border-sky-500 bg-sky-50 text-sky-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
              <input type="text" value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}
                placeholder="What is this about?"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
              <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                placeholder="Write your message here..."
                rows={5}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none" />
            </div>
            <button type="submit" disabled={sending} className="w-full py-3 rounded-xl text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60" style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
              {sending ? <><i className="fa-solid fa-spinner fa-spin mr-2" />Sending...</> : <><i className="fa-solid fa-paper-plane mr-2" />Send Message</>}
            </button>
          </form>
        </div>

        {/* FAQs */}
        <div className="animate-fade-in-up delay-300">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-base font-semibold text-slate-800 mb-5" style={{ fontFamily: 'var(--font-display)' }}>Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <details key={i} className="group">
                  <summary className="flex items-center justify-between cursor-pointer list-none py-2 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-800 pr-4">{faq.q}</span>
                    <i className="fa-solid fa-chevron-down text-slate-400 flex-shrink-0 text-xs transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="text-sm text-slate-500 mt-2 pb-2 leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          {/* Hostel address card */}
          <div className="mt-4 rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
            <div className="h-32 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a5f)' }}>
              <div className="text-center">
                <i className="fa-solid fa-building-columns text-sky-400 text-3xl mb-2 block" />
                <p className="text-white font-semibold text-sm" style={{ fontFamily: 'var(--font-display)' }}>Sunrise Hostel</p>
                <p className="text-sky-300 text-xs">Excellence in Student Living</p>
              </div>
            </div>
            <div className="bg-white p-4">
              <p className="text-xs text-slate-500 text-center">University Campus Road, Ahmedabad, Gujarat — 380015</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
