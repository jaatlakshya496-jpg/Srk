import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { getFriendlyErrorMessage } from '../lib/firebase';
import { submitContactMessage } from '../lib/studioApi';
import { getWhatsAppUrl } from '../components/WhatsAppButton';
import { SeoHead } from '../components/SeoHead';
import { PageEnter, Reveal, STUDIO_EASE } from '../components/MotionPrimitives';

export const ContactPage: React.FC = () => {
  const { content } = useStudio();
  const prefersReducedMotion = useReducedMotion();
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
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
      const result = await submitContactMessage({ name, contactInfo, subject, message });
      setEmailSent(result.emailSent);
      setSubmitted(true);
      setName('');
      setContactInfo('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        getFriendlyErrorMessage(
          err,
          'Could not send your message right now. Please try again or use WhatsApp.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0C0B0A] py-14 text-[#F5F1EA]">
      <SeoHead
        title="Contact SRKDOST Barber Studio — Enquiries & Hours"
        description="Send an enquiry to SRKDOST Barber Studio, view verified studio hours and location details, or connect instantly via WhatsApp."
        canonicalPath="/contact"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ]}
      />
      <PageEnter className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
            Get in Touch
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F1EA] sm:text-5xl">
            Contact SRKDOST
          </h1>
          <p className="mt-3 text-base text-[#A89F91]">
            Have a question about a haircut design, group grooming session, or appointment update? Send us a message below.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">
              Send an Enquiry
            </h2>

            <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="contact-submitted"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.28, ease: STUDIO_EASE }}
                className="mt-6 rounded-xl border border-[#D4AF6A]/40 bg-[#0C0B0A] p-6"
              >
                <div className="flex items-center gap-3 text-[#D4AF6A]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-[#F5F1EA]">
                    Message Received
                  </h3>
                </div>
                <p className="mt-2 text-sm text-[#A89F91]">
                  {emailSent
                    ? 'Thank you for reaching out. Your enquiry has been saved and forwarded to the SRKDOST studio email.'
                    : 'Thank you for reaching out. Your enquiry has been saved for the SRKDOST studio team.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setEmailSent(false);
                  }}
                  className="mt-4 rounded-lg border border-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#D4AF6A] transition-colors hover:bg-[#D4AF6A] hover:text-[#0C0B0A]"
                >
                  Send Another Message
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="contact-form"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSubmit}
                className="mt-6 space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-[#A89F91]">
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder-[#A89F91]/60 focus:border-[#D4AF6A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-info" className="block text-xs font-medium text-[#A89F91]">
                      Email or Mobile *
                    </label>
                    <input
                      id="contact-info"
                      type="text"
                      required
                      maxLength={150}
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="Email address or mobile number"
                      className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder-[#A89F91]/60 focus:border-[#D4AF6A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-medium text-[#A89F91]">
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={150}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Haircut consultation, booking question, feedback..."
                    className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder-[#A89F91]/60 focus:border-[#D4AF6A] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-[#A89F91]">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder-[#A89F91]/60 focus:border-[#D4AF6A] focus:outline-none"
                  />
                </div>

                {error && <p className="text-xs text-red-400">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#0C0B0A] transition-colors hover:bg-[#E5C585] disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </motion.form>
            )}
            </AnimatePresence>
          </div>

          {/* Studio Details (Strictly non-fabricated) */}
          <Reveal delay={0.08} className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6 sm:p-8 space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">
                Studio Information
              </h2>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#F5F1EA] uppercase">
                    Studio Address
                  </h3>
                  <p className="mt-1 text-sm text-[#A89F91]">
                    {content.address || 'Studio address will appear here once added in the Admin Portal.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#F5F1EA] uppercase">
                    Business Hours
                  </h3>
                  <p className="mt-1 text-sm text-[#A89F91]">
                    {content.openingHoursDisplay || 'Opening hours can be configured and published from the Admin Portal.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#F5F1EA] uppercase">
                    Studio Email
                  </h3>
                  <p className="mt-1 text-sm text-[#A89F91]">
                    {content.email || 'Contact email can be added by the studio owner in the Admin Portal.'}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#E8DFD1]/10 pt-5">
                <a
                  href={getWhatsAppUrl('Hello SRKDOST Barber Studio, I have a question regarding an appointment.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#D4AF6A] hover:text-[#E5C585]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat via WhatsApp
                </a>
              </div>
            </div>

            {content.address && content.mapEmbedUrl && (
              <div className="overflow-hidden rounded-2xl border border-[#E8DFD1]/10 bg-[#141210]">
                <iframe
                  title="SRKDOST Barber Studio Location Map"
                  src={content.mapEmbedUrl}
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </Reveal>
        </div>
      </PageEnter>
    </main>
  );
};
