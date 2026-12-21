// Business facts and contact details. Everything the site states comes from here,
// so a change of number, turnaround or material happens in one place.
export const SITE = {
  name: 'The3DLab',
  mascot: { en: 'Kubo', ar: 'كوبو' },
  whatsapp: '201202504666',
  whatsappDisplay: '+20 120 250 4666',
  instagram: 'the3dlab.eg',
  email: 'the3dlab.company@gmail.com',
  location: { en: 'New Cairo', ar: 'القاهرة الجديدة' },
  materials: ['PLA', 'PETG', 'TPU', 'ABS', 'ASA'] as const,
  buildVolumeMm: 256,
  maxColours: 4,
  turnaround: { en: '2–3 days', ar: '٢–٣ أيام' },
  // Google Apps Script web app (email/Code.gs) that sends the customer's branded
  // confirmation and the owner's copy from the3dlab.company@gmail.com.
  // Empty string = fall back to the FormSubmit copy below.
  requestMailEndpoint: 'https://script.google.com/macros/s/AKfycbzEvq3AMCUy8CTnu6lpqurtLSYniHJgY1-R7jvcswFcGEgEJKbX49PBJgzZl-X14S1S_A/exec',
  // Fallback: plain email copy to the owner via FormSubmit. Empty string = WhatsApp only.
  leadEmailEndpoint: 'https://formsubmit.co/ajax/the3dlab.company@gmail.com',
};

export const waLink = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// Opens WhatsApp through a real link click: allowed by popup blockers and sandboxed previews.
export function openExternal(url: string) {
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
}
