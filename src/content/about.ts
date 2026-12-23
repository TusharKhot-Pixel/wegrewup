/**
 * Content for the About page, carried over from the owner's own site.
 * The copy is his, kept as written.
 */

export const ABOUT = {
  name: "Tushar Khot",
  role: "Independent designer",
  tagline: "Software you don’t outgrow.",
  status: "Taking on two projects this quarter",
  location: "India",
  city: "India",
  cityTimeZone: "Asia/Kolkata",
  email: "hello@wegrewup.com",
  socials: [
    { label: "Twitter", href: "https://x.com/tusharkhot" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/tusharkhot/" },
  ],
  support: {
    buyMeCoffeeUrl: "https://buymeacoffee.com/wegrewup",
    githubSponsorsUrl: "https://github.com/sponsors/TusharKhot-Pixel",
    directSupportUrl: "mailto:hello@wegrewup.com?subject=Supporting%20wegrewup",
  },
  intro: {
    heading: "Hi, I'm Tushar.",
    avatar: "TK",
    paragraphs: [
      "I'm an independent designer & developer. I design and build products and interfaces with curiosity and a healthy obsession.",
      "",
      "I'm into tech and a bit of everything else. Off-screen: I run, I travel, and I try to",
    ],
    curious: "stay curious.",
    curiousNote: "that's the whole plan, honestly.",
  },
};

export type AboutSection = {
  heading: string;
  body: string[];
  figure?: string;
};

export type AboutProject = {
  slug: string;
  title: string;
  company: string;
  year: string;
  period: string;
  /** Tone step in this site's palette, not a hue: 0 deepest, 4 lightest. */
  tone: number;
  figures: number;
  platforms?: string[];
  status?: string;
  highlights?: string[];
  intro: string[];
  sections: AboutSection[];
};

export const ABOUT_PROJECTS: AboutProject[] = [
  {
    slug: "dote",
    title: "A file manager with the soul of a dot-matrix display",
    company: "DOTe",
    year: "2026",
    period: "2026 · Android",
    tone: 384,
    figures: 2,
    platforms: ["Android", "Kotlin", "Room", "Baseline Profiled"],
    status: "In development",
    highlights: [
      "Local, network (FTP, SFTP, SMB), and cloud (Google Drive, Dropbox) storage in one monochrome interface",
      "Dot-matrix storage ring, smart categories (Images, Video, Audio, Docs, Archives, APKs), and multi-tab Room-cached browsing",
      "Built-in private vault, app lock, recycle bin, text editor, and storage cleanup",
      "Baseline-profiled startup with custom app icons and monochrome icon palettes",
    ],
    intro: [
      "DOTe is an independent Android file manager with the soul of a dot-matrix display. Local storage, network shares, and cloud drives live inside one calm, monochrome interface — without ads, bloat, or noisy banners.",
      "Built natively in Kotlin with Room caching and baseline profiles, DOTe pairs instant multi-tab browsing with a dot-matrix storage ring, smart categories, and a private vault.",
    ],
    sections: [
      {
        heading: "Local, network, and cloud in one calm surface",
        body: [
          "Most Android file managers bury everyday folders under cluttered dashboards and upsells. DOTe puts storage clarity first: an animated dot-matrix storage ring, quick smart categories for images, video, audio, docs, archives, and APKs, plus direct access to Google Drive, Dropbox, FTP, SFTP, and SMB shares.",
        ],
        figure: "Dot-matrix storage ring, smart categories, and multi-tab browsing",
      },
      {
        heading: "Private by default, fast by architecture",
        body: [
          "Every folder view is backed by Room caching and baseline-profiled startup so large directories open without stutter. A built-in private vault, app lock, recycle bin, text editor, and storage cleanup keep sensitive files local and under your control.",
        ],
        figure: "Private vault, app lock, and storage cleanup tools",
      },
    ],
  },
  {
    slug: "nto",
    title: "A music player for your library and your cloud",
    company: "NTO",
    year: "2026",
    period: "2026 · Android",
    tone: 385,
    figures: 2,
    platforms: ["Android", "Kotlin", "Jetpack Compose", "AGSL Shaders"],
    status: "In development",
    highlights: [
      "Full local library across Songs, Albums, Artists, Genres, and Playlists backed by Room",
      "Cloud streaming from Google Drive and Telegram channels plus Chromecast casting",
      "Liquid-glass surfaces on AGSL runtime shaders, halftone live artwork, and a blooming play flower",
      "Dot EQ with equalizer, bass boost, surround sound, and artist context via Last.fm, Deezer, and Wikipedia",
    ],
    intro: [
      "NTO V2 is an Android music player built for both your local FLAC/MP3 library and your cloud collection. It combines liquid-glass surfaces on AGSL runtime shaders, halftone live artwork, and a play button flower that blooms while playing.",
      "Stream straight from Google Drive or Telegram channels, cast to any Chromecast speaker or screen, and shape your sound with a built-in dot equalizer, bass boost, and surround controls.",
    ],
    sections: [
      {
        heading: "Liquid glass, halftone art, and tactile controls",
        body: [
          "NTO V2 is crafted natively in Kotlin and Jetpack Compose with custom AGSL runtime shaders. Album artwork transforms into live halftone textures behind translucent liquid-glass controls, paired with a tactile blooming play flower and real-time dot EQ visualizer.",
        ],
        figure: "Now Playing screen with halftone artwork, liquid glass, and dot EQ",
      },
      {
        heading: "Your local library and cloud in one queue",
        body: [
          "Browse songs, albums, artists, genres, and playlists from local storage alongside tracks streamed from Google Drive and Telegram channels. Rich artist bios and context pull cleanly from Last.fm, Deezer, and Wikipedia.",
        ],
        figure: "Library architecture, cloud streaming, and Chromecast playback",
      },
    ],
  },
  {
    slug: "gute",
    title: "A calm companion for gut health and daily rhythm",
    company: "GUTe",
    year: "2026",
    period: "2026 · Android",
    tone: 386,
    figures: 2,
    platforms: ["Android", "Kotlin", "Jetpack Compose", "AI"],
    status: "In development",
    highlights: [
      "Interactive body map for pinpointing daily digestive symptoms and comfort",
      "Food diary, hydration & vitality tracking, supplement logs, and chronological history",
      "Guided elimination protocols and structured food reintroduction workflows",
      "Trend analytics and an AI assistant to help surface personal trigger patterns",
    ],
    intro: [
      "GUTe is a quiet, editorial gut-health and digestive wellness companion for Android. Instead of clinical spreadsheets, it pairs calm typography and glass surfaces with fast daily logging.",
      "Track meals in the food diary, mark sensations on an interactive body map, log hydration and supplements, follow elimination and reintroduction protocols, and review patterns with built-in analytics and AI guidance.",
    ],
    sections: [
      {
        heading: "Interactive body map & daily logging",
        body: [
          "Digestive symptoms are hard to describe in plain checkboxes. GUTe gives you an interactive body map alongside a fast food diary, vitality & hydration logs, and supplement tracking so each day takes seconds to record.",
        ],
        figure: "Interactive body map, food diary, and daily vitality tracker",
      },
      {
        heading: "Protocols, reintroduction, and pattern insights",
        body: [
          "Whether you're running a structured elimination protocol or carefully reintroducing foods one by one, GUTe keeps your timeline organized and pairs visual analytics with an AI assistant to help connect meals and symptoms over time.",
        ],
        figure: "Elimination protocol, reintroduction log, and trend analytics",
      },
    ],
  },
  {
    slug: "wegrewup",
    title: "An annotated index of interface craft",
    company: "wegrewup",
    year: "2026",
    period: "2025 – 2026",
    tone: 387,
    figures: 2,
    platforms: ["Web", "WebGL", "Design Systems"],
    status: "Live Studio Archive",
    highlights: [
      "48 curated entries organized across 5 tactile archive shelves",
      "Real-time WebGL CRT shader specimens built without static mockups",
      "Unified dark and light ink-bone palette with sound & spring feedback",
    ],
    intro: [
      "wegrewup is an annotated index of interface craft, collecting forty-eight curated entries across five shelves. It serves as a calm, dense, archival ledger for working designers and engineers who care about sensory depth and interaction fidelity.",
      "We built wegrewup to celebrate software that feels physical: hairline boundaries, tactile audio chimes, spring physics, and code-drawn specimen interactions that turn browsing into an exploratory joy.",
    ],
    sections: [
      {
        heading: "A digital ledger for craft",
        body: [
          "Most curation platforms become noisy feeds. wegrewup is deliberately structured like a well-kept library shelf: dense numbered indices, tactile card drawers, and focused margin notes that explain why each detail matters.",
        ],
        figure: "Archive catalog, shelf classification, and index layout",
      },
      {
        heading: "Code-drawn tactile mechanics",
        body: [
          "Rather than relying on static images, every interactive specimen is drawn in code with WebGL CRT shaders, scanlines, and fluid spring curves that respond immediately to user gestures.",
        ],
        figure: "Retro CRT TV shader and interactive specimen canvas",
      },
    ],
  },
];

export const findAboutProject = (slug: string) =>
  ABOUT_PROJECTS.find((project) => project.slug === slug) ?? null;

export type Note = {
  slug: string;
  title: string;
  date: string;
  reading: string;
  excerpt: string;
  body: string[];
};

export const NOTES: Note[] = [
  {
    slug: "constraints-ship",
    title: "Constraints ship. Taste alone doesn't.",
    date: "March 2025",
    reading: "6 min",
    excerpt:
      "The projects that go well are rarely the ones with the most freedom. Here's how I try to manufacture a constraint early.",
    body: [
      "Every project I have enjoyed has had a rule in it. One rule, stated plainly, that a reasonable person could disagree with. The reading app had one: the text is the product. The camera had one: it only shoots monochrome.",
      "A rule does the work that a hundred opinions would otherwise do badly. It makes disagreement productive, because you can ask whether a proposal serves the rule rather than whether someone likes it.",
      "The trick is manufacturing the constraint early, before the shape of the work has settled. Left late, a constraint reads as an excuse. Set early, it reads as a point of view.",
    ],
  },
  {
    slug: "motion-as-grammar",
    title: "Motion is grammar, not decoration",
    date: "January 2025",
    reading: "8 min",
    excerpt:
      "A transition tells you where something came from and where it went. Most interfaces spend that information on nothing.",
    body: [
      "The useful question about any animation is not whether it looks good, but what it tells you. A panel that grows from the thing you tapped has taught you where it lives. A panel that fades in has taught you nothing.",
      "That is why the timings matter more than the shapes. A stagger of seventy milliseconds reads as a sequence; two hundred reads as a delay. The same curve, an order of magnitude apart, is a different idea.",
      "Decoration is fine. But if the motion is the only place the interface explains its own structure, spending it on decoration is expensive.",
    ],
  },
  {
    slug: "systems-rot",
    title: "Systems rot from the edges",
    date: "November 2024",
    reading: "5 min",
    excerpt:
      "Design systems don't fail in the middle. They fail in the exceptions nobody wrote down.",
    body: [
      "The core of a system is easy to keep clean — buttons, fields, cards, the parts everyone looks at. The rot happens in the one-off state that shipped under pressure and was never folded back in.",
      "So the maintenance work is not the tidy-up pass. It is the habit of writing the exception down the moment it happens, even if the answer is simply that this case is allowed to be different.",
      "A system with a documented exception is still a system. A system with silent exceptions is a suggestion.",
    ],
  },
  {
    slug: "reading-the-brief",
    title: "What I actually read in a brief",
    date: "August 2024",
    reading: "4 min",
    excerpt:
      "Not the requirements list. The two sentences where the client stops sounding like a company.",
    body: [
      "Briefs contain two kinds of sentence. The first describes the deliverable, and it is mostly useful for pricing. The second kind slips out when someone forgets to be careful — and that is where the project actually is.",
      "I collect those sentences and quote them back at the start of the work. It is a cheap way to make sure we are building the thing that was meant, and not the thing that was listed.",
    ],
  },
];

export const findNote = (slug: string) => NOTES.find((note) => note.slug === slug) ?? null;

export type Experiment = {
  title: string;
  kind: string;
  body: string;
  tone: number;
};

export const EXPERIMENTS: Experiment[] = [
  {
    title: "Dot-matrix type engine",
    kind: "Canvas",
    body: "A glyph renderer that draws any word as a grid of squares, animated a column at a time.",
    tone: 152,
  },
  {
    title: "Hairline grid generator",
    kind: "CSS",
    body: "A ruled layout that derives every line from a single container measurement.",
    tone: 212,
  },
  {
    title: "View-transition morphs",
    kind: "Motion",
    body: "Matching a small card to a full-bleed hero without any hard-coded coordinates.",
    tone: 268,
  },
  {
    title: "Grain without images",
    kind: "SVG",
    body: "Film grain built from turbulence, animated with a stepped transform.",
    tone: 28,
  },
  {
    title: "Rolling counters",
    kind: "DOM",
    body: "Slot-machine digits that only move when the value actually changes.",
    tone: 330,
  },
  {
    title: "Cursor physics",
    kind: "Pointer",
    body: "A dot that tracks exactly and a ring that lags behind it on a lerp.",
    tone: 190,
  },
];

export type StudioCapability = {
  index: string;
  title: string;
  description: string;
  tags: string[];
};

export const STUDIO_CAPABILITIES: StudioCapability[] = [
  {
    index: "01",
    title: "Mobile Apps (iOS & Android)",
    description:
      "End-to-end consumer and utility apps with tactile gestures, local-first state, crisp motion, and store-ready polish.",
    tags: ["iOS", "Android", "Local-first", "Play & App Store"],
  },
  {
    index: "02",
    title: "Web & Product Systems",
    description:
      "Fast, typographic web applications, interactive dashboards, and multi-platform component libraries built to scale cleanly.",
    tags: ["React", "TypeScript", "Design Tokens", "Web"],
  },
  {
    index: "03",
    title: "AI & Agentic Interfaces",
    description:
      "Thoughtful AI workflows — inline writing tools, semantic memory, and on-device intelligence that never feels loud or intrusive.",
    tags: ["On-device", "Agentic UX", "Streaming UI"],
  },
  {
    index: "04",
    title: "Design Engineering & Motion",
    description:
      "Spring physics, WebGL shaders, subtle audio cues, and custom canvas specimens that turn static screens into physical software.",
    tags: ["Framer Motion", "WebGL", "Canvas", "Sound"],
  },
];

export type ProcessStep = {
  step: string;
  title: string;
  body: string;
};

export const STUDIO_PROCESS: ProcessStep[] = [
  {
    step: "01",
    title: "Begin with the problem",
    body: "We spend time living with a workflow before sketching a single screen — finding the friction worth solving and the small details people actually remember.",
  },
  {
    step: "02",
    title: "Cut what gets in the way",
    body: "Every button, drawer, and prompt has to earn its place. We trim extra steps until the main task feels effortless on the very first try.",
  },
  {
    step: "03",
    title: "Build it to feel right",
    body: "We prototype directly in working code so pacing, motion, sound, and touch feedback are judged on real phones instead of flat mockups.",
  },
  {
    step: "04",
    title: "Keep it yours",
    body: "Local-first wherever possible, free from ads and tracking scripts, and light on storage — software that respects your device and stays out of your business.",
  },
];

export type FaqCategory = "Studio" | "Platforms & AI" | "Working Together";

export type FaqItem = {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
};

export const STUDIO_FAQS: FaqItem[] = [
  {
    id: "what-is-wegrewup",
    category: "Studio",
    question: "What does wegrewup build?",
    answer:
      "wegrewup is an independent product and app studio led by Tushar Khot. We ship our own thoughtful mobile and web software.",
  },
  {
    id: "which-platforms",
    category: "Platforms & AI",
    question: "Which platforms do you support?",
    answer:
      "We design and ship across Android, iOS, and modern Web — including React/TypeScript web apps, mobile product systems, and Play Store / App Store ready builds.",
  },
  {
    id: "ai-privacy",
    category: "Platforms & AI",
    question: "How do you handle privacy and AI data?",
    answer:
      "We design privacy-first by default: minimal data collection, zero ad SDKs, local-first storage where possible, and transparent handling of prompts so user inputs are never silently harvested to train models.",
  },
  {
    id: "availability",
    category: "Working Together",
    question: "What is your current availability and time zone?",
    answer:
      "We take on two client projects per quarter out of India (IST), collaborating async and live across US, European, and APAC time zones.",
  },
  {
    id: "bug-feedback",
    category: "Studio",
    question: "How do I report a bug, suggest an idea, or collaborate?",
    answer:
      "Use the Contact tab to pick a topic (Mobile App, Web Product, Collaboration, or Bug / Feedback) and send a brief directly, or write to hello@wegrewup.com.",
  },
  {
    id: "delete-data",
    category: "Platforms & AI",
    question: "How can I request access or deletion of my data?",
    answer:
      "Email hello@wegrewup.com from your associated address. You can review full retention, consent, and deletion rights anytime in our Privacy Policy.",
  },
];

export type LegalSection = {
  num: string;
  heading: string;
  body: string[];
};

export const PRIVACY_POLICY: { updated: string; lede: string; sections: LegalSection[] } = {
  updated: "Updated December 2026",
  lede: "wegrewup (operated by Tushar Anil Khot, India) builds software that respects your attention and device. This page outlines what minimal information is handled when you browse our site or use apps released by the studio, including DOTe.",
  sections: [
    {
      num: "01",
      heading: "Local-first & minimal collection",
      body: [
        "This website does not load third-party ad networks, behavioral tracking pixels, cross-site analytics beacons, or IP-based geolocation lookups. Theme preference (light or dark) is stored strictly inside your browser's localStorage, and your local clock region is derived on-device from your browser timezone.",
        "Webfonts are loaded from Fontshare and Google Fonts (api.fontshare.com, fonts.googleapis.com, and fonts.gstatic.com), which receive standard HTTP request metadata such as your IP address and browser user agent when serving font files.",
      ],
    },
    {
      num: "02",
      heading: "Information you choose to send",
      body: [
        "The Contact page does not store form submissions on a wegrewup server. Submitting the form opens a pre-filled draft in your own email app addressed to hello@wegrewup.com, so we only receive the name, email address, topic, and message you intentionally choose to send.",
      ],
    },
    {
      num: "03",
      heading: "Apps & on-device processing",
      body: [
        "Studio apps built under wegrewup — including DOTe — are engineered to process local files, vaults, and media on-device wherever possible. Optional Google Drive or Dropbox connections only access files you explicitly open, and every network permission is scoped strictly to the feature you request.",
      ],
    },
    {
      num: "04",
      heading: "Optional Support sign-in & payments",
      body: [
        "If you voluntarily sign in with Google on DOTe's optional Support screen, we store only your Google user ID, verified email address, display name, and verified payment or subscription receipts in Cloudflare D1 so your support history restores across devices and reinstalls.",
        "Payment details (UPI PINs, card numbers, and bank credentials) are handled exclusively by Razorpay, PayPal, or Ko-fi and never touch wegrewup servers.",
      ],
    },
    {
      num: "05",
      heading: "AI & assistant features",
      body: [
        "If an app includes optional AI assistance, prompts are transmitted over encrypted channels solely to fulfill your request. We do not sell user prompts or use private content to train studio-owned models without explicit disclosure and consent.",
      ],
    },
    {
      num: "06",
      heading: "No sale of data",
      body: [
        "wegrewup never sells, rents, or trades user information with data brokers, advertisers, or third-party marketing platforms.",
      ],
    },
    {
      num: "07",
      heading: "Access, corrections & deletion",
      body: [
        "You may request access to, correction of, or deletion of any email correspondence or DOTe Support account record (Google account link and stored receipts) at any time by writing to hello@wegrewup.com. Requests are answered within 2 business days.",
      ],
    },
  ],
};

export const TERMS_OF_SERVICE: { updated: string; lede: string; sections: LegalSection[] } = {
  updated: "Updated December 2026",
  lede: "These terms govern access to the wegrewup website, experimental playground tools, and software published by Tushar Anil Khot (wegrewup Studio).",
  sections: [
    {
      num: "01",
      heading: "Acceptance of terms",
      body: [
        "By browsing wegrewup or downloading software published by the studio, you agree to use the services responsibly and in accordance with applicable laws.",
      ],
    },
    {
      num: "02",
      heading: "Intellectual property & craft",
      body: [
        "All visual systems, code-drawn WebGL/Canvas specimens, copy, case studies, and brand marks presented on this site remain the intellectual property of Tushar Anil Khot (wegrewup Studio) and respective clients unless explicitly noted.",
      ],
    },
    {
      num: "03",
      heading: "Optional voluntary tips & support",
      body: [
        "Optional one-time and monthly payments on DOTe's Support screen (via Razorpay / UPI, PayPal, or Ko-fi) are purely voluntary tips to support independent Android development. They are not charitable or 80G tax-deductible donations and do not unlock extra app features, subscriptions, or digital goods.",
        "See the Refund & Cancellation Policy for cancellation instructions and duplicate-charge refunds.",
      ],
    },
    {
      num: "04",
      heading: "Client work & engagements",
      body: [
        "Scope, deliverables, timelines, and IP assignment for product design or software engineering engagements are governed separately by signed project statements of work.",
      ],
    },
    {
      num: "05",
      heading: "Pre-release & experimental builds",
      body: [
        "Playground experiments and early beta app builds are shared on an as-is basis to test interaction mechanics and may evolve or be retired without prior notice.",
      ],
    },
    {
      num: "06",
      heading: "Limitation of liability",
      body: [
        "While every release is engineered with care, wegrewup provides public web tools and software without warranties of uninterrupted availability and is not liable for indirect or consequential damages.",
      ],
    },
    {
      num: "07",
      heading: "Contact",
      body: [
        "Questions regarding these terms or licensing inquiries can be directed to Tushar Anil Khot (wegrewup) at hello@wegrewup.com.",
      ],
    },
  ],
};

export const REFUND_POLICY: { updated: string; lede: string; sections: LegalSection[] } = {
  updated: "Updated December 2026",
  lede: "Clear cancellation and refund rules for optional one-time and monthly support payments made to Tushar Anil Khot (wegrewup) for DOTe and studio software.",
  sections: [
    {
      num: "01",
      heading: "Voluntary tips, no goods shipped",
      body: [
        "All payments on DOTe's Support screen (UPI / Razorpay, PayPal, and Ko-fi) are purely voluntary tips supporting independent software development. No physical goods are shipped, and no extra app features or digital perks are locked behind payment.",
        "Voluntary support payments are not charitable or 80G tax-deductible donations.",
      ],
    },
    {
      num: "02",
      heading: "Cancelling monthly support",
      body: [
        "Monthly Razorpay UPI AutoPay and PayPal plans can be cancelled anytime directly inside DOTe (Support → Cancel monthly support). Razorpay cancels at the end of the current paid billing cycle so you are not charged again; PayPal stops future billing immediately.",
        "Ko-fi memberships are managed directly through Ko-fi (Account & Billing).",
      ],
    },
    {
      num: "03",
      heading: "Refund eligibility & timelines",
      body: [
        "Because tips are voluntary and deliver no physical goods, completed payments are generally non-refundable.",
        "However, duplicate, unauthorized, or accidental charges reported within 7 days of the transaction date will be reviewed and, once approved, refunded to the original payment method within 5–7 business days.",
      ],
    },
    {
      num: "04",
      heading: "Operator & grievance contact",
      body: [
        "Operator: Tushar Anil Khot (wegrewup), India.",
        "Email hello@wegrewup.com (or wegrewwup@gmail.com for DOTe Support receipt and Google Sign-In inquiries) with your transaction ID and date. All payment, cancellation, and refund inquiries receive a response within 2 business days.",
      ],
    },
  ],
};

