import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Send, X, AlertCircle, Calendar } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { getWhatsAppUrl } from './WhatsAppButton';
import { AiFaceAvatar } from './AiFaceAvatar';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const STARTER_PROMPTS = [
  'Suggest a low-maintenance fade for thick wavy hair',
  'What services are available right now?',
  'How do I book and check my appointment status?',
];

export const AiAssistantWidget: React.FC = () => {
  const { haircuts, services, config, content } = useStudio();
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const studioContext = useMemo(() => {
    const activeServices = services
      .filter((s) => s.active)
      .map((s) => ({
        name: s.name,
        priceInr: s.priceInr,
        durationMinutes: s.durationMinutes,
      }));
    const activeHaircuts = haircuts
      .filter((h) => h.active)
      .map((h) => ({
        name: h.name,
        category: h.category,
        hairType: h.hairType,
        maintenanceLevel: h.maintenanceLevel,
      }));

    return {
      services: activeServices,
      haircuts: activeHaircuts,
      availabilityNote: `Studio hours: ${config.openHour} to ${config.closeHour}, slot duration ${config.slotDurationMinutes} mins. Approval mode: ${config.requireAdminApproval ? 'Requests start as Pending until confirmed by studio' : 'Instant confirmation'}. Barbers: ${config.barbers.join(', ')}.`,
      businessNote: [
        content.address ? `Address: ${content.address}` : 'Address not yet published by studio.',
        content.openingHoursDisplay
          ? `Display Hours: ${content.openingHoursDisplay}`
          : '',
      ]
        .filter(Boolean)
        .join(' '),
    };
  }, [services, haircuts, config, content]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setErrorMsg('');
    const nextHistory = [...messages, { role: 'user' as const, text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-8),
          studioContext,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setErrorMsg(
          data.error ||
            'AI Barber Assistant is currently unavailable. Please use Book Appointment or the WhatsApp icon.'
        );
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply! }]);
        setTimeout(() => {
          scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
        }, 40);
      }
    } catch {
      setErrorMsg(
        'Could not connect to the AI Barber Assistant. Please browse the 70 Haircuts or use the WhatsApp icon.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Launcher Button stacked cleanly below WhatsApp at bottom-right */}
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open SRKDOST AI Barber Assistant"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.94 }}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="assistant-pulse fixed right-5 bottom-5 z-40 inline-flex h-12 items-center gap-2.5 rounded-full border border-[#C7A46A]/70 bg-[#171717]/95 pr-4 pl-1.5 text-xs font-semibold text-[#F5F5F5] shadow-xl backdrop-blur-md transition-colors duration-200 hover:border-[#C7A46A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A46A]"
          >
            <AiFaceAvatar size="md" />
            <span className="whitespace-nowrap">AI Stylist</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="SRKDOST AI Barber Assistant"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-4 bottom-5 z-[55] flex h-[470px] max-h-[75vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#141414] shadow-2xl sm:right-5"
          >
          <header className="flex items-center justify-between border-b border-white/10 bg-[#171717] px-4 py-3">
            <div className="flex items-center gap-3">
              <AiFaceAvatar size="lg" thinking={loading} />
              <div>
                <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
                  SRKDOST AI Barber Assistant
                </h2>
                <p className="text-[11px] text-[#A7A7A7]">
                  Style recommendations, services &amp; booking guide
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Barber Assistant"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#A7A7A7] hover:bg-white/5 hover:text-[#F5F5F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <AiFaceAvatar size="sm" className="mt-0.5" />
                  <p className="rounded-xl border border-white/10 bg-[#171717] p-3 text-xs leading-relaxed text-[#D4D4D4]">
                    Namaste! Ask me to recommend one of our 70 haircut designs, explain fade &amp; beard options, or check booking steps.
                  </p>
                </div>
                <div className="space-y-2">
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="block w-full rounded-lg border border-white/10 bg-[#1A1A1A] px-3 py-2 text-left text-xs text-[#F5F5F5] transition-colors hover:border-[#C7A46A]/60"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && <AiFaceAvatar size="sm" className="mt-0.5" />}
                <div
                  className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#C7A46A] font-medium text-[#101010]'
                      : 'border border-white/10 bg-[#1C1C1C] text-[#F5F5F5]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-2 justify-start">
                <AiFaceAvatar size="sm" thinking className="mt-0.5" />
                <div className="rounded-xl border border-white/10 bg-[#1C1C1C] px-3.5 py-2.5 text-xs text-[#A7A7A7]">
                  Thinking...
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-xs text-red-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                  <p>{errorMsg}</p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Footer Links */}
          <div className="flex items-center justify-between border-t border-white/10 bg-[#121212] px-4 py-2 text-[11px]">
            <Link
              to="/book"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 font-semibold text-[#C7A46A] hover:underline"
            >
              <Calendar className="h-3 w-3" aria-hidden="true" />
              Book Appointment
            </Link>
            <a
              href={getWhatsAppUrl('Hello SRKDOST, I chatted with the AI Assistant and would like help with a booking.')}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#25D366] hover:underline"
            >
              Talk on WhatsApp
            </a>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-[#171717] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about hairstyles or booking..."
              aria-label="Message SRKDOST AI Barber Assistant"
              maxLength={800}
              className="flex-1 rounded-lg border border-white/10 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5] placeholder-[#A7A7A7] focus:border-[#C7A46A] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C7A46A] text-[#101010] hover:bg-[#D4B47E] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};
