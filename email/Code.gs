/**
 * The3DLab · website request emails
 * Runs as a Google Apps Script web app owned by the3dlab.company@gmail.com.
 * The website's quote form POSTs here; this sends
 *   1) a branded confirmation to the customer, from the3dlab.company@gmail.com
 *   2) a copy of the request to the3dlab.company@gmail.com (reply goes to the customer)
 * Deploy: Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone.
 */

var OWNER = 'the3dlab.company@gmail.com';
var SITE = 'https://www.the3dlabeg.com';
var WHATSAPP = '201202504666';
var WHATSAPP_DISPLAY = '+20 120 250 4666';
var INSTAGRAM = 'the3dlab.eg';
var TZ = 'Africa/Cairo';

// ---------- entry points ----------

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var result = handleRequest_(data);
    return json_(result);
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

function doGet() {
  return json_({ ok: true, service: 'The3DLab request emails' });
}

// Run this once from the editor to grant permission and send yourself a sample of both emails.
function sendTestToMe() {
  handleRequest_({
    lang: 'en', name: 'Mostafa', email: OWNER, phone: '010 1234 5678', item: '', type: 'University project', material: 'PETG',
    colours: 'Black + orange', size: 'Up to 15 cm', qty: '2', date: '2027-01-10', file: 'A model link',
    link: 'https://makerworld.com/en/models/000000', uni: 'GIU', notes: 'Sensor bracket for my graduation robot.',
    whatsapp: 'Hi The3DLab, I’d like a price.'
  }, true);
}

// ---------- logic ----------

function handleRequest_(d, skipLimits) {
  if (d.website) return { ok: true }; // honeypot: bots fill hidden fields
  var email = clean_(d.email, 120).toLowerCase();
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(email)) return { ok: false, error: 'email' };

  // Your copy is ALWAYS sent. Only the customer's confirmation is limited (one per address per 10 minutes),
  // so nobody can use the form to flood someone else's inbox.
  var sendCustomer = true;
  if (!skipLimits) {
    var cache = CacheService.getScriptCache();
    var key = 'r_' + Utilities.base64EncodeWebSafe(email).slice(0, 200);
    if (cache.get(key)) sendCustomer = false; else cache.put(key, '1', 600);
    if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, error: 'quota' };
    if (MailApp.getRemainingDailyQuota() < 2) sendCustomer = false;
  }

  var r = {
    lang: d.lang === 'ar' ? 'ar' : 'en',
    name: clean_(d.name, 60),
    email: email,
    phone: clean_(d.phone, 30),
    item: clean_(d.item, 60),
    type: clean_(d.type, 60),
    material: clean_(d.material, 40),
    colours: clean_(d.colours, 80),
    size: clean_(d.size, 40),
    qty: clean_(d.qty, 6),
    date: niceDate_(clean_(d.date, 20), d.lang === 'ar'),
    file: clean_(d.file, 60),
    link: /^https?:\/\//i.test(String(d.link || '')) ? clean_(d.link, 300) : '',
    uni: clean_(d.uni, 80),
    notes: clean_(d.notes, 800),
    whatsapp: clean_(d.whatsapp, 1500),
    ref: 'W-' + Utilities.formatDate(new Date(), TZ, 'yyMMdd-HHmm') + String(Math.floor(Math.random() * 90) + 10)
  };

  var o = buildOwnerEmail(r, sendCustomer);
  GmailApp.sendEmail(OWNER, o.subject, o.text, { htmlBody: o.html, name: 'The3DLab website', replyTo: r.email });

  if (sendCustomer) {
    try {
      var c = buildCustomerEmail(r);
      GmailApp.sendEmail(r.email, c.subject, c.text, { htmlBody: c.html, name: 'The3DLab', replyTo: OWNER });
    } catch (err) { console.error('confirmation failed', err); } // the order already reached you; don't fail the request
  }
  return { ok: true, ref: r.ref };
}

function niceDate_(iso, ar) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  var en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var arM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var day = String(+m[3]), mon = +m[2] - 1;
  if (!ar) return day + ' ' + en[mon] + ' ' + m[1];
  var d2a = function (x) { return x.replace(/\d/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[c]; }); };
  return d2a(day) + ' ' + arM[mon] + ' ' + d2a(m[1]);
}

// "010 1234 5678" -> "201012345678" for a wa.me link
function waNumber_(phone) {
  var d = String(phone || '').replace(/\D/g, '');
  if (/^01\d{9}$/.test(d)) return '2' + d;
  if (/^0020/.test(d)) return d.slice(2);
  return d;
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- email templates (shared with the local preview) ----------

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

var COPY = {
  en: {
    subject: function (r) { return 'Got it' + (r.name ? ', ' + r.name : '') + '. Your request is in.'; },
    preheader: 'We’re on it. A price, print time and pickup date are next, on WhatsApp.',
    bubble: 'Sent. I’ll keep the printer warm.',
    title: 'We’ve got your request.',
    lead: function (r) {
      return 'Thanks' + (r.name ? ', ' + esc(r.name) : '') + '. Your request is confirmed on our side and we’re already on it. ' +
        'Next, we’ll message you on WhatsApp with a price, the print time and a pickup date, before you pay anything.';
    },
    summary: 'Your request',
    labels: { ref: 'Reference', phone: 'WhatsApp', item: 'Item', type: 'Project', material: 'Material', colours: 'Colours', size: 'Size', qty: 'Quantity', date: 'Needed by', file: '3D file', link: 'Model link', uni: 'University', notes: 'Notes' },
    nextTitle: 'What happens next',
    next: [
      ['We check your file.', 'Size, walls, supports and the model’s licence, so it prints right the first time.'],
      ['You get your quote.', 'Price, print time and pickup date, on WhatsApp.'],
      ['We print it.', 'Ready in 2–3 days on average. Pickup in New Cairo, or ask for delivery.']
    ],
    waNote: 'Next: send us your 3D file on WhatsApp. Your reference is already in the message.',
    waButton: 'Open WhatsApp',
    fileNote: 'Attach your 3D file (STL, 3MF, OBJ or STEP) in the WhatsApp chat.',
    shopNote: 'Questions about colours or sizes? Message us on WhatsApp.',
    shopFirst: ['We check your order.', 'Colours, quantity and the date you need it.'],
    signoff: 'Talk soon,',
    team: 'The3DLab',
    tagline: 'Precision, printed.',
    pickup: 'Pickup in New Cairo · delivery on request',
    why: 'You’re getting this because you asked for a price on the3dlabeg.com. Just reply to this email if anything’s wrong.',
    material_help: 'Help me choose'
  },
  ar: {
    subject: function (r) { return 'وصلنا' + (r.name ? ' يا ' + r.name : '') + '. طلبك عندنا.'; },
    preheader: 'بنشتغل عليه. السعر ووقت الطباعة وميعاد الاستلام هيوصلوك على واتساب.',
    bubble: 'اتبعت. هسخّن الطابعة.',
    title: 'طلبك وصلنا.',
    lead: function (r) {
      return 'شكرًا' + (r.name ? ' يا ' + esc(r.name) : '') + '. طلبك اتأكد عندنا وبدأنا نشتغل عليه. ' +
        'الخطوة الجاية: هنكلمك على واتساب بالسعر ووقت الطباعة وميعاد الاستلام، قبل ما تدفع أي حاجة.';
    },
    summary: 'تفاصيل طلبك',
    labels: { ref: 'رقم الطلب', phone: 'واتساب', item: 'القطعة', type: 'المشروع', material: 'الخامة', colours: 'الألوان', size: 'المقاس', qty: 'الكمية', date: 'مطلوب يوم', file: 'ملف ثلاثي الأبعاد', link: 'لينك الموديل', uni: 'الجامعة', notes: 'ملاحظات' },
    nextTitle: 'اللي هيحصل بعد كده',
    next: [
      ['بنراجع ملفك.', 'المقاس والجدران والدعامات ورخصة الموديل، علشان يتطبع صح من أول مرة.'],
      ['بيوصلك السعر.', 'السعر ووقت الطباعة وميعاد الاستلام، على واتساب.'],
      ['بنطبعه.', 'جاهز في ٢–٣ أيام في المتوسط. استلام من القاهرة الجديدة، أو اطلب توصيل.']
    ],
    waNote: 'الخطوة الجاية: ابعتلنا ملفك على واتساب. رقم طلبك مكتوب في الرسالة.',
    waButton: 'افتح واتساب',
    fileNote: 'ابعت ملف الموديل (STL أو 3MF أو OBJ أو STEP) في شات واتساب.',
    shopNote: 'عندك سؤال عن الألوان أو المقاسات؟ كلمنا على واتساب.',
    shopFirst: ['بنراجع طلبك.', 'الألوان والكمية والميعاد اللي محتاجه فيه.'],
    signoff: 'نتكلم قريب،',
    team: 'The3DLab',
    tagline: 'الدقة، مطبوعة.',
    pickup: 'استلام من القاهرة الجديدة · توصيل عند الطلب',
    why: 'الإيميل ده وصلك علشان طلبت سعر من the3dlabeg.com. لو في أي حاجة غلط، رد على الإيميل ده.',
    material_help: 'ساعدني أختار'
  }
};

var C = { night: '#070C1F', navy: '#101B3D', orange: '#FF6A1A', yellow: '#FFD23F', paper: '#F4F6FA', white: '#FFFFFF', line: '#D3DAE6', muted: '#4B5675', s2: '#E9EDF5' };

function buildCustomerEmail(r) {
  var t = COPY[r.lang];
  var ar = r.lang === 'ar';
  var dir = ar ? 'rtl' : 'ltr';
  var align = ar ? 'right' : 'left';
  var font = ar
    ? "'IBM Plex Sans Arabic', Tahoma, 'Segoe UI', Arial, sans-serif"
    : "Geist, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
  var mono = "'Geist Mono', 'SF Mono', Menlo, Consolas, monospace";
  var wa = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(r.item
    ? (ar ? 'أهلًا The3DLab، بخصوص طلب رقم ' : 'Hi The3DLab, about request ') + r.ref
    : (ar ? 'أهلًا The3DLab، ده ملف طلب رقم ' : 'Hi The3DLab, here is the file for request ') + r.ref);

  var rows = [['ref', r.ref, true], ['type', r.type], ['item', r.item], ['material', r.material], ['colours', r.colours], ['size', r.size], ['qty', r.qty], ['date', r.date], ['file', r.file], ['link', r.link], ['uni', r.uni], ['notes', r.notes]]
    .filter(function (x) { return x[1]; })
    .map(function (x, i) {
      var val = x[0] === 'link' ? '<a href="' + esc(x[1]) + '" style="color:#C2410C;text-decoration:underline;word-break:break-all;" dir="ltr">' + esc(x[1]) + '</a>' : esc(x[1]).replace(/\n/g, '<br>');
      return '<tr>' +
        '<td style="padding:10px 0;border-top:' + (i ? '1px solid ' + C.line : '0') + ';font-size:13px;line-height:18px;color:' + C.muted + ';width:38%;vertical-align:top;text-align:' + align + ';">' + t.labels[x[0]] + '</td>' +
        '<td style="padding:10px 0;border-top:' + (i ? '1px solid ' + C.line : '0') + ';font-size:14px;line-height:20px;color:' + C.navy + ';font-weight:' + (x[2] ? '600' : '500') + ';vertical-align:top;text-align:' + align + ';' + (x[2] ? 'font-family:' + mono + ';letter-spacing:0.02em;' : '') + '"' + (x[2] ? ' dir="ltr"' : '') + '>' + val + '</td></tr>';
    }).join('');

  // layer lines: the brand's printed texture, as a strip of thin bars
  var layers = '';
  for (var i = 0; i < 7; i++) layers += '<tr><td style="height:3px;line-height:3px;font-size:0;background:' + (i % 2 ? C.night : '#1A2650') + ';">&nbsp;</td></tr>';

  var shop = !!r.item;
  var nextSteps = shop ? [t.shopFirst].concat(t.next.slice(1)) : t.next;
  var steps = nextSteps.map(function (s, i) {
    return '<tr>' +
      '<td style="width:36px;vertical-align:top;padding:0 0 18px;text-align:' + align + ';">' +
      '<div style="width:28px;height:28px;border-radius:8px;background:' + (i === 0 ? C.orange : C.s2) + ';color:' + C.navy + ';font-family:' + mono + ';font-size:13px;font-weight:600;line-height:28px;text-align:center;">' + (i + 1) + '</div></td>' +
      '<td style="vertical-align:top;padding:2px 0 18px;text-align:' + align + ';">' +
      '<div style="font-size:15px;line-height:21px;font-weight:600;color:' + C.navy + ';">' + s[0] + '</div>' +
      '<div style="font-size:14px;line-height:21px;color:' + C.muted + ';margin-top:2px;">' + s[1] + '</div></td></tr>';
  }).join('');

  var html =
'<!DOCTYPE html><html lang="' + r.lang + '" dir="' + dir + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
'<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">' +
'<title>' + esc(t.subject(r)) + '</title>' +
'<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet">' +
'<style>@media (max-width:620px){.px{padding-left:22px!important;padding-right:22px!important}.h1{font-size:30px!important;line-height:33px!important}}</style>' +
'</head><body style="margin:0;padding:0;background:' + C.paper + ';">' +
'<div style="display:none;max-height:0;overflow:hidden;opacity:0;">' + esc(t.preheader) + '</div>' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + C.paper + ';"><tr><td align="center" style="padding:28px 12px;">' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="' + dir + '" style="max-width:600px;font-family:' + font + ';">' +

// header
'<tr><td style="background:' + C.night + ';border-radius:20px 20px 0 0;padding:28px 36px 24px;text-align:' + align + ';" class="px">' +
'<a href="' + SITE + '" style="text-decoration:none;"><img src="' + SITE + '/email/the3dlab-logo-dark.png" width="150" height="49" alt="The3DLab" style="display:inline-block;border:0;width:150px;height:auto;"></a>' +
'</td></tr>' +
'<tr><td style="background:' + C.night + ';"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + layers + '</table></td></tr>' +

// hero
'<tr><td style="background:' + C.navy + ';padding:30px 36px 34px;" class="px">' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="' + dir + '"><tr>' +
'<td style="vertical-align:middle;text-align:' + align + ';">' +
'<div style="display:inline-block;background:' + C.white + ';color:' + C.navy + ';font-size:14px;line-height:19px;font-weight:600;padding:9px 14px;border-radius:14px;' + (ar ? 'border-bottom-left-radius:4px;' : 'border-bottom-right-radius:4px;') + '">' + t.bubble + '</div>' +
'<h1 class="h1" style="margin:16px 0 0;font-size:36px;line-height:38px;font-weight:700;letter-spacing:' + (ar ? '0' : '-0.035em') + ';color:' + C.paper + ';">' + t.title + '</h1>' +
'</td>' +
'<td width="104" style="vertical-align:bottom;text-align:center;width:104px;"><img src="' + SITE + '/email/kubo-wink.png" width="96" height="96" alt="Kubo" style="display:block;border:0;width:96px;height:96px;margin:0 auto;"></td>' +
'</tr></table></td></tr>' +

// body
'<tr><td style="background:' + C.white + ';padding:32px 36px 8px;text-align:' + align + ';" class="px">' +
'<p style="margin:0 0 26px;font-size:16px;line-height:' + (ar ? '28px' : '25px') + ';color:' + C.navy + ';">' + t.lead(r) + '</p>' +
'<div style="font-size:13px;line-height:18px;font-weight:600;color:' + C.muted + ';margin:0 0 6px;">' + t.summary + '</div>' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="' + dir + '" style="border-top:2px solid ' + C.navy + ';border-bottom:1px solid ' + C.line + ';margin:0 0 30px;">' + rows + '</table>' +
'<div style="font-size:18px;line-height:24px;font-weight:700;letter-spacing:' + (ar ? '0' : '-0.02em') + ';color:' + C.navy + ';margin:0 0 16px;">' + t.nextTitle + '</div>' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="' + dir + '">' + steps + '</table>' +
'</td></tr>' +

// whatsapp
'<tr><td style="background:' + C.white + ';padding:6px 36px 34px;" class="px">' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + C.paper + ';border-radius:14px;" dir="' + dir + '"><tr><td style="padding:20px 22px;text-align:' + align + ';">' +
'<div style="font-size:14px;line-height:21px;color:' + C.navy + ';margin:0 0 14px;">' + (shop ? t.shopNote : t.waNote + '<br><span style="color:' + C.muted + ';">' + t.fileNote + '</span>') + '</div>' +
'<a href="' + wa + '" style="display:inline-block;background:' + C.orange + ';color:' + C.navy + ';font-size:15px;line-height:20px;font-weight:600;text-decoration:none;padding:13px 22px;border-radius:14px;">' + t.waButton + '</a>' +
'</td></tr></table>' +
'<p style="margin:28px 0 0;font-size:15px;line-height:23px;color:' + C.navy + ';">' + t.signoff + '<br><strong>' + t.team + '</strong></p>' +
'</td></tr>' +

// footer
'<tr><td style="background:' + C.night + ';border-radius:0 0 20px 20px;padding:26px 36px 28px;text-align:' + align + ';" class="px">' +
'<div style="font-size:20px;line-height:24px;font-weight:700;letter-spacing:' + (ar ? '0' : '-0.03em') + ';color:' + C.paper + ';">' + t.tagline + '</div>' +
'<div style="margin:12px 0 0;font-size:13px;line-height:21px;color:#A6B0CC;">' +
'<a href="' + SITE + '" style="color:#FF8A4C;text-decoration:none;">the3dlabeg.com</a> &nbsp;·&nbsp; ' +
'<a href="https://instagram.com/' + INSTAGRAM + '" style="color:#FF8A4C;text-decoration:none;" dir="ltr">@' + INSTAGRAM + '</a> &nbsp;·&nbsp; ' +
'<a href="https://wa.me/' + WHATSAPP + '" style="color:#FF8A4C;text-decoration:none;" dir="ltr">' + WHATSAPP_DISPLAY + '</a><br>' + t.pickup + '</div>' +
'<div style="margin:14px 0 0;font-size:12px;line-height:18px;color:#78839F;">' + t.why + '</div>' +
'</td></tr>' +
'</table></td></tr></table></body></html>';

  var text = [t.title, '', t.lead(r).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'), '', t.summary + ':']
    .concat([['ref', r.ref], ['type', r.type], ['item', r.item], ['material', r.material], ['colours', r.colours], ['size', r.size], ['qty', r.qty], ['date', r.date], ['file', r.file], ['link', r.link], ['uni', r.uni], ['notes', r.notes]]
      .filter(function (x) { return x[1]; }).map(function (x) { return '- ' + t.labels[x[0]] + ': ' + x[1]; }))
    .concat(['', t.nextTitle + ':'], (r.item ? [t.shopFirst].concat(t.next.slice(1)) : t.next).map(function (s, i) { return (i + 1) + '. ' + s[0] + ' ' + s[1]; }),
      ['', (r.item ? t.shopNote : t.waNote) + ' ' + wa, '', t.signoff, t.team, t.tagline, SITE]).join('\n');

  return { subject: t.subject(r), html: html, text: text };
}

function buildOwnerEmail(r, confirmed) {
  var L = COPY.en.labels;
  var rows = [['ref', r.ref], ['phone', r.phone], ['type', r.type], ['item', r.item], ['material', r.material], ['colours', r.colours], ['size', r.size], ['qty', r.qty], ['date', r.date], ['file', r.file], ['link', r.link], ['uni', r.uni], ['notes', r.notes]]
    .filter(function (x) { return x[1]; });
  var subject = 'New request · ' + (r.item || r.type || 'Website') + ' · ' + (r.name || r.email);
  var waCustomer = r.phone ? 'https://wa.me/' + waNumber_(r.phone) + '?text=' + encodeURIComponent((r.lang === 'ar' ? 'أهلًا ' : 'Hi ') + (r.name || '') + (r.lang === 'ar' ? '، معاك The3DLab بخصوص طلب ' : ', it’s The3DLab about request ') + r.ref) : '';
  var html = '<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#101B3D;max-width:560px;">' +
    '<h2 style="margin:0 0 6px;font-size:20px;">' + esc(r.name || 'Someone') + ' asked for a price</h2>' +
    '<p style="margin:0 0 12px;color:#4B5675;font-size:14px;">' + esc(r.email) + ' · site language: ' + r.lang.toUpperCase() + ' · ' + (confirmed ? 'confirmation email sent' : 'no confirmation sent (repeat within 10 minutes)') + '</p>' +
    (waCustomer ? '<p style="margin:0 0 16px;"><a href="' + waCustomer + '" style="display:inline-block;background:#FF6A1A;color:#101B3D;font-weight:600;text-decoration:none;padding:10px 16px;border-radius:10px;">Message them on WhatsApp</a></p>' : '') +
    '<table cellpadding="0" cellspacing="0" style="width:100%;border-top:2px solid #101B3D;font-size:14px;">' +
    rows.map(function (x) { return '<tr><td style="padding:8px 0;border-bottom:1px solid #D3DAE6;color:#4B5675;width:35%;vertical-align:top;">' + L[x[0]] + '</td><td style="padding:8px 0;border-bottom:1px solid #D3DAE6;vertical-align:top;">' + esc(x[1]).replace(/\n/g, '<br>') + '</td></tr>'; }).join('') +
    '</table>' +
    '<p style="margin:16px 0 0;font-size:13px;color:#4B5675;">Reply to this email to answer them by email.</p></div>';
  var text = subject + '\n' + r.email + '\n' + r.phone + '\n\n' + rows.map(function (x) { return L[x[0]] + ': ' + x[1]; }).join('\n') + (waCustomer ? '\n\nWhatsApp them: ' + waCustomer : '');
  return { subject: subject, html: html, text: text };
}
