// Business facts and contact details. Everything the site states comes from here,
// so a change of number, turnaround or material happens in one place.
export const SITE = {
  name: 'The3DLab',
  mascot: { en: 'Kubo', ar: 'كوبو' },
  whatsapp: '201202504666',
  whatsappDisplay: '+20 120 250 4666',
  instagram: 'the3dlab.eg',
  location: { en: 'New Cairo', ar: 'القاهرة الجديدة' },
  materials: ['PLA', 'PETG', 'TPU', 'ABS', 'ASA'] as const,
  buildVolumeMm: 256,
  maxColours: 4,
  turnaround: { en: '2–3 days', ar: '٢–٣ أيام' },
  // Optional: an email copy of every quote request. Set to a FormSubmit AJAX URL
  // (https://formsubmit.co/ajax/<your-email>) or any endpoint that accepts JSON POSTs.
  // Empty string = WhatsApp only.
  leadEmailEndpoint: '',
};

export const waLink = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
