import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { submitContactMessage } from '../lib/studioApi';
import { getWhatsAppUrl } from '../components/WhatsAppButton';

export const ContactPage: React.FC = () => {
  const { content } = useStudio();
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2 || contactInfo.trim().length < 3 || subject.trim().length < 2 || message.trim().length < 5) {
      setError('Please complete all fields so our team can assist you properly.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({ name, contactInfo, subject, message });
      setSubmitted(true);
      setName('');
      setContactInfo('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Could not send your message right now. Please try again or use WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#101010] py-14 text-[#F5F5F5]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
            Get in Touch
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F5F5] sm:text-5xl">
            Contact SRKDOST
          </h1>
          <p className="mt-3 text-base text-[#A7A7A7]">
            Have a question about a haircut design, group grooming session, or appointment update? Send us a message below.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">
              Send an Enquiry
            </h2>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-[#C7A46A]/40 bg-[#101010] p-6">
                <div className="flex items-center gap-3 text-[#C7A46A]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-[#F5F5F5]">
                    Message Received
                  </h3>
                </div>
                <p className="mt-2 text-sm text-[#A7A7A7]">
                  Thank you for reaching out. Your enquiry has been saved for the SRKDOST studio team.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 rounded-lg border border-[#C7A46A] px-4 py-2 text-xs font-semibold text-[#C7A46A] hover:bg-[#C7A46A] hover:text-[#101010]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-[#A7A7A7]">
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#A7A7A7]/60 focus:border-[#C7A46A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-info" className="block text-xs font-medium text-[#A7A7A7]">
                      Email or Mobile *
                    </label>
                    <input
                      id="contact-info"
                      type="text"
                      required
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="Email address or mobile number"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#A7A7A7]/60 focus:border-[#C7A46A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-medium text-[#A7A7A7]">
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Haircut consultation, booking question, feedback..."
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#A7A7A7]/60 focus:border-[#C7A46A] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-[#A7A7A7]">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#A7A7A7]/60 focus:border-[#C7A46A] focus:outline-none"
                  />
                </div>

                {error && <p className="text-xs text-red-400">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#C7A46A] px-6 py-3 text-sm font-semibold text-[#101010] hover:bg-[#D4B47E] disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>

          {/* Studio Details (Strictly non-fabricated) */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-8 space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">
                Studio Information
              </h2>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#C7A46A]" aria-hidden="true" />
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#F5F5F5] uppercase">
                    Studio Address
                  </h3>
                  <p className="mt-1 text-sm text-[#A7A7A7]">
                    {content.address || 'Studio address will appear here once added in the Admin Portal.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#C7A46A]" aria-hidden="true" />
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#F5F5F5] uppercase">
                    Business Hours
                  </h3>
                  <p className="mt-1 text-sm text-[#A7A7A7]">
                    {content.openingHoursDisplay || 'Opening hours can be configured and published from the Admin Portal.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#C7A46A]" aria-hidden="true" />
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#F5F5F5] uppercase">
                    Studio Email
                  </h3>
                  <p className="mt-1 text-sm text-[#A7A7A7]">
                    {content.email || 'Contact email can be added by the studio owner in the Admin Portal.'}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/10 pt-5">
                <a
                  href={getWhatsAppUrl('Hello SRKDOST Barber Studio, I have a question regarding an appointment.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#C7A46A] hover:text-[#D4B47E]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat via WhatsApp
                </a>
              </div>
            </div>

            {content.address && content.mapEmbedUrl && (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#171717]">
                <iframe
                  title="SRKDOST Barber Studio Location Map"
                  src={content.mapEmbedUrl}
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
};
