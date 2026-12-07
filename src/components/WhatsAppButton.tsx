import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

const WHATSAPP_E164 = '919996639578';

export function getWhatsAppUrl(
  message = 'Hello SRKDOST Barber Studio, I would like to enquire about booking a haircut appointment.'
): string {
  return `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(message)}`;
}

export const WhatsAppButton: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="whatsapp-pulse fixed right-5 bottom-20 z-[45] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-200 hover:scale-110 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A46A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101010]"
    >
      {/* Official WhatsApp SVG mark */}
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 fill-current"
        aria-hidden="true"
      >
        <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.353.615 4.65 1.785 6.674L2.667 29.333l6.817-1.788a13.28 13.28 0 0 0 6.52 1.703h.005c7.362 0 13.337-5.975 13.337-13.338 0-3.562-1.387-6.912-3.905-9.431A13.255 13.255 0 0 0 16.004 2.667Zm0 24.335h-.004a11.06 11.06 0 0 1-5.639-1.544l-.405-.24-4.046 1.061 1.08-3.944-.264-.42a11.028 11.028 0 0 1-1.693-5.911c0-6.103 4.966-11.07 11.073-11.07 2.957 0 5.736 1.153 7.826 3.245a11.003 11.003 0 0 1 3.242 7.827c0 6.104-4.967 11.071-11.07 11.071Zm6.074-8.293c-.333-.167-1.97-.972-2.275-1.083-.305-.111-.527-.167-.749.167-.222.333-.86 1.083-1.055 1.305-.194.222-.388.25-.721.083-.333-.166-1.406-.518-2.678-1.653-.99-.883-1.658-1.973-1.853-2.306-.194-.333-.02-.513.146-.679.15-.15.333-.388.5-.582.166-.194.221-.333.332-.555.111-.222.056-.416-.028-.582-.083-.167-.749-1.804-1.026-2.47-.27-.649-.545-.561-.749-.571l-.638-.011c-.222 0-.583.083-.888.416-.305.333-1.165 1.138-1.165 2.775s1.193 3.219 1.36 3.441c.166.222 2.348 3.585 5.688 5.027.795.343 1.415.548 1.899.701.798.254 1.524.218 2.098.132.64-.096 1.97-.805 2.248-1.582.277-.777.277-1.443.194-1.582-.083-.139-.305-.222-.638-.389Z" />
      </svg>
    </motion.a>
  );
};
