// Site copy still shared by several pages (steps, FAQ, materials, quote form), English and Egyptian Arabic.
// Store-layout copy lives in copy.ts. Voice: confident and technical (see the brand kit).
export const strings = {
  en: {
    ui: {
      skip: "Skip to content",
      lang: "عربي",
      langLabel: "التبديل للعربية",
      theme: "Switch theme",
      themeLight: "Light",
      themeDark: "Dark",
      sendFileWa: "Send your file on WhatsApp",
      getPrice: "Get a price"
    },
    season: "Project season: print slots fill fast. Send your file early, especially if your discussion is close.",
    steps: {
      title: "How ordering works.",
      lead: "No account and no online checkout. You pay only after you approve the price.",
      items: [
        {
          t: "Send your file",
          d: "STL, 3MF, OBJ or STEP. No file? Send a model link from MakerWorld, Printables or Thingiverse."
        },
        {
          t: "Get your quote",
          d: "A price, the print time and a pickup date, before you pay anything."
        },
        {
          t: "Confirm and pay",
          d: "InstaPay, Vodafone Cash, bank transfer or cash."
        },
        {
          t: "Collect your print",
          d: "Pick it up in New Cairo, or ask for delivery. Every part is checked before it leaves."
        }
      ]
    },
    faq: {
      title: "Questions.",
      items: [
        {
          q: "What file do you need?",
          a: "STL or 3MF works best; STEP and OBJ are fine. Export at real size in millimetres. No file? Send a model link from MakerWorld, Printables or Thingiverse."
        },
        {
          q: "What’s the biggest part you can print?",
          a: "256 × 256 × 256 mm in one piece. Bigger models are split into parts that are printed separately and joined."
        },
        {
          q: "How long does it take?",
          a: "An average job is ready in 2–3 days. Your quote gives the exact pickup date, so you know before you pay."
        },
        {
          q: "Can you design the model for me?",
          a: "We don’t offer design. Bring a 3D file or a link to a model, and we’ll make sure it prints right."
        },
        {
          q: "Which material should I pick?",
          a: "PLA for models and display pieces, PETG for parts that work, TPU for anything flexible, ABS or ASA for heat and sun. Not sure? Tell us what the part does and we’ll pick."
        },
        {
          q: "How is the price worked out?",
          a: "From the material your part uses and the time it spends on the printer. Small simple parts are cheap; big or slow prints cost more. Students get student rates."
        }
      ]
    },
    filament: {
      title: "Pick a filament.",
      lead: "Five materials, almost any colour, up to four colours in one print. Tap a material and a colour to see the part change.",
      colour: "Colour",
      multi: "Multicolour (up to 4)",
      props: {
        stiff: "Stiffness",
        heat: "Heat resistance",
        flex: "Flexibility",
        outdoor: "Outdoor / UV"
      },
      materials: {
        PLA: {
          name: "PLA",
          d: "The everyday material. Crisp detail, wide colour range, easy on budget. Softens around 55°C: keep it out of hot cars.",
          best: "Models, prototypes, gifts, architecture"
        },
        PETG: {
          name: "PETG",
          d: "Tougher and more heat-resistant than PLA, slightly flexible, food-container friendly. The engineering default.",
          best: "Enclosures, brackets, functional parts"
        },
        TPU: {
          name: "TPU",
          d: "Rubber-like. Bends, squashes and springs back. Grips and absorbs shock.",
          best: "Phone cases, seals, feet, grips"
        },
        ABS: {
          name: "ABS",
          d: "Tough and heat-resistant to around 100°C. Can be smoothed and sanded.",
          best: "Car interior parts, housings"
        },
        ASA: {
          name: "ASA",
          d: "ABS that survives the sun: UV-stable for outdoor use.",
          best: "Outdoor fittings, signage, car exteriors"
        }
      }
    },
    build: {
      layer: "Layer",
      height: "Height",
      time: "Print time"
    },
    footer: {
      tagline: "Precision, printed.",
      managed: "Managed by Kubo, a cube with opinions.",
      pickup: "Pickup in New Cairo · delivery on request",
      rights: "© 2026 The3DLab"
    },
    quote: {
      name: "Your name",
      namePh: "So we know who we’re talking to",
      email: "Your email",
      emailPh: "Your confirmation goes here",
      emailBad: "Add a valid email so we can confirm your request.",
      type: "What are you printing?",
      types: {
        student: "University project",
        personal: "Gift or personal piece",
        part: "Replacement or custom part",
        business: "Business order",
        kit: "A piece from the shop"
      },
      material: "Material",
      materialHelp: "Help me choose",
      colours: "Colour(s)",
      coloursPh: "e.g. black, or white + orange",
      size: "Roughly how big?",
      sizes: {
        s: "Palm-sized",
        m: "Up to 15 cm",
        l: "Up to 25 cm",
        xl: "Bigger (split into parts)"
      },
      qty: "Quantity",
      date: "Needed by",
      file: "Do you have the 3D file?",
      files: {
        yes: "Yes (STL, 3MF, OBJ, STEP)",
        link: "A model link",
        no: "Not yet"
      },
      link: "Model link",
      linkPh: "Paste a MakerWorld, Printables or Thingiverse link",
      linkOk: "link detected",
      linkBad: "That doesn’t look like a model link. Paste the full address.",
      uni: "University (for student rates)",
      uniPh: "e.g. GIU, AUC, Ain Shams",
      notes: "Anything else?",
      notesPh: "What the part does, tolerances, deadline details",
      license: "We check the model’s licence before printing. Some models on MakerWorld, Printables and Thingiverse are for personal use only.",
      msg: {
        head: "Hi The3DLab, I’d like a price.",
        name: "Name",
        type: "Project",
        material: "Material",
        colours: "Colours",
        size: "Size",
        qty: "Quantity",
        date: "Needed by",
        file: "3D file",
        link: "Model link",
        uni: "University",
        notes: "Notes",
        end: "I’ll attach my file here."
      }
    },
    pages: {
      students: {
        deadlineTitle: "Work back from your discussion.",
        deadlineLead: "Pick your discussion date. We’ll show when to send your file so you have time to test and fix.",
        discussion: "Discussion date",
        sendBy: "Send your file by",
        ideal: "Ideal",
        latest: "Latest",
        deadlineNote: "Based on our average 2–3 day turnaround, plus time for you to test the part. During project season, earlier is safer."
      }
    }
  },
  ar: {
    ui: {
      skip: "انتقل للمحتوى",
      lang: "EN",
      langLabel: "Switch to English",
      theme: "تغيير الوضع",
      themeLight: "فاتح",
      themeDark: "غامق",
      sendFileWa: "ابعت ملفك على واتساب",
      getPrice: "اعرف السعر"
    },
    season: "موسم المشاريع: مواعيد الطباعة بتتحجز بسرعة. ابعت ملفك بدري، خصوصًا لو المناقشة قرّبت.",
    steps: {
      title: "الطلب بيمشي إزاي.",
      lead: "من غير حساب ومن غير دفع أونلاين. بتدفع بس بعد ما توافق على السعر.",
      items: [
        {
          t: "ابعت ملفك",
          d: "STL أو 3MF أو OBJ أو STEP. معندكش ملف؟ ابعت لينك موديل من MakerWorld أو Printables أو Thingiverse."
        },
        {
          t: "خد عرض السعر",
          d: "السعر ووقت الطباعة وميعاد الاستلام، قبل ما تدفع أي حاجة."
        },
        {
          t: "أكّد وادفع",
          d: "إنستاباي، فودافون كاش، تحويل بنكي أو كاش."
        },
        {
          t: "استلم طباعتك",
          d: "استلم من القاهرة الجديدة أو اطلب توصيل. كل قطعة بتتراجع قبل ما تخرج."
        }
      ]
    },
    faq: {
      title: "أسئلة.",
      items: [
        {
          q: "محتاجين ملف نوعه إيه؟",
          a: "STL أو 3MF الأفضل، وSTEP وOBJ ينفعوا. صدّر الملف بالمقاس الحقيقي بالملّي. معندكش ملف؟ ابعت لينك موديل من MakerWorld أو Printables أو Thingiverse."
        },
        {
          q: "أكبر قطعة تقدروا تطبعوها قد إيه؟",
          a: "٢٥٦ × ٢٥٦ × ٢٥٦ ملّي في قطعة واحدة. الموديلات الأكبر بتتقسم أجزاء تتطبع لوحدها وتتجمع."
        },
        {
          q: "بتاخد وقت قد إيه؟",
          a: "الشغلانة المتوسطة بتخلص في ٢–٣ أيام. عرض السعر فيه ميعاد الاستلام بالظبط، فبتعرف قبل ما تدفع."
        },
        {
          q: "ممكن تصمموا الموديل؟",
          a: "إحنا مش بنقدم تصميم. هات ملف 3D أو لينك موديل، وإحنا نضمن إنه يتطبع صح."
        },
        {
          q: "أختار أنهي خامة؟",
          a: "PLA للماكيتات وقطع العرض، PETG للقطع اللي هتشتغل، TPU لأي حاجة مرنة، ABS أو ASA للحرارة والشمس. مش متأكد؟ قولنا القطعة هتعمل إيه وإحنا نختار."
        },
        {
          q: "السعر بيتحسب إزاي؟",
          a: "من الخامة اللي القطعة بتاخدها والوقت اللي بتقضيه على الطابعة. القطع الصغيرة البسيطة رخيصة، والكبيرة أو البطيئة أغلى. الطلبة ليهم أسعار خاصة."
        }
      ]
    },
    filament: {
      title: "اختار الخامة.",
      lead: "خمس خامات، تقريبًا أي لون، ولحد أربع ألوان في نفس القطعة. دوس على خامة ولون وشوف القطعة بتتغير.",
      colour: "اللون",
      multi: "ألوان متعددة (لحد ٤)",
      props: {
        stiff: "الصلابة",
        heat: "تحمّل الحرارة",
        flex: "المرونة",
        outdoor: "برّه / الشمس"
      },
      materials: {
        PLA: {
          name: "PLA",
          d: "الخامة اليومية. تفاصيل حادة، ألوان كتير، وسعرها حلو. بتلين عند ٥٥ درجة تقريبًا: بلاش تسيبها في عربية في الشمس.",
          best: "ماكيتات، نماذج، هدايا، عمارة"
        },
        PETG: {
          name: "PETG",
          d: "أقوى من الـ PLA وبتستحمل حرارة أكتر، فيها مرونة بسيطة. الاختيار الهندسي الأساسي.",
          best: "علب، حوامل، قطع شغالة"
        },
        TPU: {
          name: "TPU",
          d: "زي الكاوتش. بتتني وتتضغط وترجع. بتمسك كويس وبتمتص الصدمات.",
          best: "جرابات، جوانات، رجول، مقابض"
        },
        ABS: {
          name: "ABS",
          d: "قوية وبتستحمل حرارة لحد ١٠٠ درجة تقريبًا. ينفع تتصنفر وتتنعّم.",
          best: "قطع جوه العربية، علب"
        },
        ASA: {
          name: "ASA",
          d: "زي الـ ABS بس بتستحمل الشمس: ثابتة قدام الأشعة فوق البنفسجية.",
          best: "قطع برّه البيت، لافتات، برّه العربية"
        }
      }
    },
    build: {
      layer: "الطبقة",
      height: "الارتفاع",
      time: "وقت الطباعة"
    },
    footer: {
      tagline: "الدقة، مطبوعة.",
      managed: "بإدارة كوبو، مكعب ليه رأي.",
      pickup: "الاستلام في القاهرة الجديدة · التوصيل عند الطلب",
      rights: "© ٢٠٢٦ The3DLab"
    },
    quote: {
      name: "اسمك",
      namePh: "عشان نعرف بنكلم مين",
      email: "إيميلك",
      emailPh: "هيوصلك عليه تأكيد الطلب",
      emailBad: "اكتب إيميل صحيح علشان نبعتلك التأكيد.",
      type: "هتطبع إيه؟",
      types: {
        student: "مشروع جامعة",
        personal: "هدية أو حاجة شخصية",
        part: "قطعة غيار أو قطعة مخصوصة",
        business: "طلب لشركة",
        kit: "قطعة من المحل"
      },
      material: "الخامة",
      materialHelp: "ساعدوني أختار",
      colours: "اللون/الألوان",
      coloursPh: "مثلًا أسود، أو أبيض + برتقاني",
      size: "الحجم تقريبًا؟",
      sizes: {
        s: "قد كف الإيد",
        m: "لحد ١٥ سم",
        l: "لحد ٢٥ سم",
        xl: "أكبر (هتتقسم أجزاء)"
      },
      qty: "العدد",
      date: "محتاجها يوم",
      file: "معاك ملف الـ 3D؟",
      files: {
        yes: "أيوه (STL، 3MF، OBJ، STEP)",
        link: "لينك موديل",
        no: "لسه"
      },
      link: "لينك الموديل",
      linkPh: "الصق لينك من MakerWorld أو Printables أو Thingiverse",
      linkOk: "اللينك اتعرف",
      linkBad: "ده مش شكل لينك موديل. الصق العنوان كامل.",
      uni: "الجامعة (لأسعار الطلبة)",
      uniPh: "مثلًا GIU، AUC، عين شمس",
      notes: "حاجة تانية؟",
      notesPh: "القطعة هتعمل إيه، المقاسات المهمة، تفاصيل الميعاد",
      license: "بنراجع رخصة الموديل قبل الطباعة. بعض الموديلات على MakerWorld وPrintables وThingiverse للاستخدام الشخصي بس.",
      msg: {
        head: "أهلًا The3DLab، عايز أعرف السعر.",
        name: "الاسم",
        type: "المشروع",
        material: "الخامة",
        colours: "الألوان",
        size: "الحجم",
        qty: "العدد",
        date: "محتاجها يوم",
        file: "ملف 3D",
        link: "لينك الموديل",
        uni: "الجامعة",
        notes: "ملاحظات",
        end: "هبعت الملف هنا."
      }
    },
    pages: {
      students: {
        deadlineTitle: "احسبها بالعكس من المناقشة.",
        deadlineLead: "اختار ميعاد المناقشة، وهنقولك تبعت ملفك إمتى عشان يبقى عندك وقت تجرّب وتصلّح.",
        discussion: "ميعاد المناقشة",
        sendBy: "ابعت ملفك قبل",
        ideal: "الأفضل",
        latest: "آخر ميعاد",
        deadlineNote: "محسوبة على متوسط ٢–٣ أيام للطباعة، زائد وقت تجرّب فيه القطعة. في موسم المشاريع، بدري أضمن."
      }
    }
  }
} as const;

export type Lang = keyof typeof strings;
export type Strings = (typeof strings)['en'];
