/**
 * Content for the About page, carried over from the owner's own site.
 * The copy is his, kept as written.
 */

export const ABOUT = {
  name: "Tushar Khot",
  role: "Independent designer",
  tagline: "Products, interfaces and the systems that hold them together.",
  status: "Taking on two projects this quarter",
  location: "Mumbai, India",
  city: "Mumbai, India",
  cityTimeZone: "Asia/Kolkata",
  email: "hello@tusharkhot.com",
  socials: [
    { label: "Twitter", href: "https://x.com/tusharkhot" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/tusharkhot/" },
  ],
  intro: {
    heading: "Hi, I'm Tushar.",
    avatar: "TK",
    paragraphs: [
      "I'm an independent designer. I build products and interfaces with curiosity and a healthy obsession.",
      "Lately I've been building wegrewup and working with early-stage teams on product and design, and before that I spent a few years shipping consumer apps at scale.",
      "I'm into tech, a bit of everything else, and lately markets (I know). Off-screen: I run, I travel, and I try to",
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
    slug: "wegrewup",
    title: "An annotated index of interface craft",
    company: "wegrewup",
    year: "2026",
    period: "2025 – 2026",
    tone: 384,
    figures: 2,
    platforms: ["Web", "WebGL", "Design Systems"],
    status: "Live Studio Product",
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
  {
    slug: "aspora",
    title: "Building an identity through design",
    company: "Aspora",
    year: "2026",
    period: "2025 – 2026",
    tone: 384,
    figures: 2,
    platforms: ["iOS", "Android", "Web"],
    status: "Shipped · 1M+ users",
    highlights: [
      "Unified product identity across cross-border transfers and cards",
      "Atomic multi-platform design tokens cutting handoff time in half",
      "Tactile balance reveals, exchange guarantees, and freeze controls",
    ],
    intro: [
      "Aspora is a rapidly growing fintech company with 1M+ users that enables its users to manage, send, and spend money across borders. Over the past couple of months, I helped them craft a personality for some of their existing core products and leverage that to shape new ones.",
      "The company did a speed run when it went from a product built around sending money to letting users spend and manage it as they move across borders. Somewhere in that, the experience missed out on some much-deserved love: a cohesive language and a core personality that makes it memorable.",
      "With that as our north star, we set out to build an identity that Aspora could call its own.",
    ],
    sections: [
      {
        heading: "Crafting distinct identities",
        body: [
          "Since the product line and capabilities were still expanding, we honed our focus on unifying the core identity elements that could carry across all the apps. We added visual elements, streamlined the information on each screen to reduce cognitive load, and tied it together with interactions that could scale.",
          "Certain journeys, like onboarding or sending money, are anchored around a promise that motivated the user to start them in the first place. A reward or zero transaction fees for getting onboarded, or the best possible exchange rate while sending money. We arranged the information to keep that promise front and center.",
        ],
        figure: "Identity system, typography scale, and card surfaces",
      },
      {
        heading: "Unifying through interactions",
        body: [
          "To support rapid product development across iOS, Android, and web, we crafted an atomic token system. Typography, color hierarchies, and motion primitives were codified into shared libraries, cutting design-to-production turnaround in half.",
        ],
        figure: "Component library and token architecture",
      },
      {
        heading: "Tightening the details",
        body: [
          "Financial applications often feel transactional and cold. We injected subtle tactile feedback into balance reveals, transfer swipes, and card freezing toggles, turning mundane tasks into moments of quiet satisfaction.",
        ],
      },
    ],
  },
  {
    slug: "CRED",
    title: "Rewarding good financial behavior",
    company: "CRED",
    year: "2025",
    period: "2022 – 2025",
    tone: 385,
    figures: 2,
    platforms: ["iOS", "Android"],
    status: "Shipped · 17M+ members",
    highlights: [
      "Tactile bill-pay flows with custom springs and celebratory audio",
      "Velocity-calibrated card stacks and drawers for high-trust surfaces",
      "Interaction architecture spanning rewards, bills, and wealth views",
    ],
    intro: [
      "CRED is a members-only ecosystem crafting premium fintech experiences for 17M+ high-trust individuals. Over several years, I led interface and interaction design across core bill payment journeys, rewards, and wealth management.",
      "The product's DNA has always been bold, tactile, and uncompromising. Our challenge was pushing that sensory experience further while streamlining high-stakes transactions.",
    ],
    sections: [
      {
        heading: "Elevating everyday transactions",
        body: [
          "Paying a credit card bill isn't inherently exciting. We re-imagined the bill pay flow as a satisfying tactile ceremony: layered depth, custom spring curves, and rewarding audio cues that celebrate financial responsibility.",
        ],
        figure: "Bill payment ceremony and payment success states",
      },
      {
        heading: "Tactile micro-surfaces",
        body: [
          "Every card, carousel, and drawer was tuned to feel physical. By calibrating gesture response and velocity tracking, the interface responds directly to finger speed, creating an effortless sense of weight and momentum.",
        ],
        figure: "Layered surfaces, spring gestures, and tactile controls",
      },
    ],
  },
  {
    slug: "pocket",
    title: "Designing a thought companion",
    company: "Pocket",
    year: "2025",
    period: "2024 – 2025",
    tone: 386,
    figures: 2,
    platforms: ["Hardware", "AI", "iOS"],
    status: "Shipped",
    highlights: [
      "Screen-free LED, haptic, and auditory sensory feedback language",
      "Automatic semantic clustering across voice thoughts and notes",
      "Paired companion app with calm chronological timeline retrieval",
    ],
    intro: [
      "Pocket is a personal AI companion capturing your mind in motion. It records passing thoughts, meetings, or ambient observations, transforming them into structured summaries, reminders, and action items.",
      "With no distracting screens or notifications, the hardware and software pair together seamlessly to preserve deep focus and thought flow.",
    ],
    sections: [
      {
        heading: "Designing without a screen",
        body: [
          "When the device has no display, every single LED blink, haptic pulse, and auditory chime becomes the entire communication layer. We developed a sensory grammar that signals listening, processing, and storage states with zero ambiguity.",
        ],
        figure: "Sensory language and companion app thought timeline",
      },
      {
        heading: "The thought timeline",
        body: [
          "Traditional notes apps organize by folders. Pocket organizes by time and conceptual clustering, using vector embeddings to surface connections between thoughts recorded weeks apart.",
        ],
        figure: "Automatic clustering and conceptual graph visualization",
      },
    ],
  },
  {
    slug: "reader",
    title: "A reading app that gets out of the way",
    company: "Reader",
    year: "2026",
    period: "2025 – 2026",
    tone: 387,
    figures: 2,
    platforms: ["iOS", "Android"],
    status: "Shipped",
    highlights: [
      "Zero-glare dark reading surface tuned for late-night mobile sessions",
      "Thumb-zone controls replacing ten years of accumulated chrome",
      "Single coherent typographic scale and page-turn motion grammar",
    ],
    intro: [
      "Reader is a long-form reading app used by a few hundred thousand people who mostly read on their phones, late, in short bursts. The product worked. The experience around it had quietly accumulated a decade of small decisions that no longer agreed with each other.",
      "My job was to give it a single point of view again: one type scale, one motion language, one idea about what the app should feel like when you open it at 11pm.",
    ],
    sections: [
      {
        heading: "Designing for the eleventh hour",
        body: [
          "Almost everyone we spoke to read in the dark, in bed, one-handed. That one fact rewrote most of the interface: the chrome had to disappear, the targets had to sit inside the thumb's reach, and nothing could ever flash white at the moment of a page turn.",
        ],
        figure: "Reading surface, light and dark, before and after",
      },
    ],
  },
  {
    slug: "city-noise",
    title: "Mapping a city's noise, hour by hour",
    company: "Data",
    year: "2025",
    period: "2024 – 2025",
    tone: 388,
    figures: 2,
    platforms: ["Web", "Data Visualization"],
    status: "Published Study",
    highlights: [
      "Hourly urban acoustic traces scannable from a single street day",
      "Zoomable day, week, and seasonal windows preserving daily shape",
      "Legible public visualizations built for everyday route choices",
    ],
    intro: [
      "A public data project that turns a year of urban sound measurements into something a resident can actually read: how loud their street is, when, and why.",
      "The hard part was never the data — it was making a chart that changes how someone chooses a route home.",
    ],
    sections: [
      {
        heading: "A day is the only unit that matters",
        body: [
          "Annual averages told nobody anything. Every view starts from a single day, then lets you widen the window — a week, a season — without ever losing the shape of the day underneath.",
        ],
        figure: "Day trace and acoustic heatmaps",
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
    title: "Start with a feeling",
    body: "Every product begins with how it should feel in the hand: calm, responsive, clear, and unmistakably intentional.",
  },
  {
    step: "02",
    title: "Remove until it works",
    body: "We strip away unnecessary flows, banners, and noise until only what serves the user's real moment remains.",
  },
  {
    step: "03",
    title: "Engineer the tactile layer",
    body: "Type scales, spring timings, micro-haptics, and audio cues are tuned directly in code — never left in static slides.",
  },
  {
    step: "04",
    title: "Protect by default",
    body: "Privacy is a baseline constraint: no bloat, no ad SDKs, minimal data footprint, and on-device execution wherever practical.",
  },
];

export type ProofMetric = {
  value: string;
  label: string;
  detail: string;
};

export const STUDIO_METRICS: ProofMetric[] = [
  {
    value: "17M+",
    label: "CRED members",
    detail: "Bill-pay, rewards, and wealth surfaces crafted at consumer scale.",
  },
  {
    value: "1M+",
    label: "Aspora users",
    detail: "Cross-border transfers and atomic design tokens across iOS, Android, and Web.",
  },
  {
    value: "48",
    label: "Curated entries",
    detail: "Indexed tactile interaction specimens inside the wegrewup digital archive.",
  },
  {
    value: "0",
    label: "Ad trackers",
    detail: "Zero intrusive ads or hidden telemetry in wegrewup studio releases.",
  },
];

export const STUDIO_MARQUEE = [
  "Tactile Interfaces",
  "Private By Default",
  "Local First",
  "Mobile & Web",
  "No Ads",
  "Design Engineering",
  "Built In Mumbai",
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
      "wegrewup is an independent product and app studio led by Tushar Khot. We ship our own thoughtful mobile and web software while partnering with early-stage founders and product teams on zero-to-one apps and design systems.",
  },
  {
    id: "which-platforms",
    category: "Platforms & AI",
    question: "Which platforms do you support?",
    answer:
      "We design and ship across Android, iOS, and modern Web — including React/TypeScript web apps, mobile product systems, interactive hardware companions, and Play Store / App Store ready builds.",
  },
  {
    id: "ai-privacy",
    category: "Platforms & AI",
    question: "How do you handle privacy and AI data?",
    answer:
      "We design privacy-first by default: minimal data collection, zero ad SDKs, local-first storage where possible, and transparent handling of prompts so user inputs are never silently harvested to train models.",
  },
  {
    id: "client-engagements",
    category: "Working Together",
    question: "Can startups or teams hire wegrewup?",
    answer:
      "Yes. We take on focused 4 to 12 week engagements — either solo embedded or leading product design and frontend engineering for MVPs, redesigns, and interaction systems.",
  },
  {
    id: "turnaround",
    category: "Working Together",
    question: "How quickly can an MVP or redesign ship?",
    answer:
      "Focused design systems or prototype sprints usually run 2 to 4 weeks; full zero-to-one app design and frontend builds run 4 to 12 weeks depending on platform scope and integrations.",
  },
  {
    id: "availability",
    category: "Working Together",
    question: "What is your current availability and time zone?",
    answer:
      "We take on two client projects per quarter out of Mumbai, India (IST), collaborating async and live across US, European, and APAC time zones.",
  },
  {
    id: "bug-feedback",
    category: "Studio",
    question: "How do I report a bug, suggest an idea, or collaborate?",
    answer:
      "Use the Contact tab to pick a topic (Mobile App, Web Product, Collaboration, or Bug / Feedback) and send a brief directly, or write to hello@tusharkhot.com.",
  },
  {
    id: "delete-data",
    category: "Platforms & AI",
    question: "How can I request access or deletion of my data?",
    answer:
      "Email hello@tusharkhot.com from your associated address. You can review full retention, consent, and deletion rights anytime in our Privacy Policy.",
  },
];

export type LegalSection = {
  num: string;
  heading: string;
  body: string[];
};

export const PRIVACY_POLICY: { updated: string; lede: string; sections: LegalSection[] } = {
  updated: "Updated 2026",
  lede: "wegrewup builds software that respects your attention and device. This page outlines what minimal information is handled when you browse our site or use apps released by the studio.",
  sections: [
    {
      num: "01",
      heading: "Local-first & minimal collection",
      body: [
        "This website does not load third-party ad networks, behavioral tracking pixels, or cross-site analytics beacons. Theme preference (light or dark) is stored strictly inside your browser's localStorage.",
      ],
    },
    {
      num: "02",
      heading: "Information you choose to send",
      body: [
        "When you email us or submit an inquiry via the Contact page, we only receive the name, email address, project topic, and message you intentionally send.",
      ],
    },
    {
      num: "03",
      heading: "Apps & on-device processing",
      body: [
        "Studio apps built under wegrewup are engineered to process user state on-device wherever possible. Any network permission is scoped strictly to the core feature requested by the user.",
      ],
    },
    {
      num: "04",
      heading: "AI & assistant features",
      body: [
        "Where an app includes optional AI assistance, prompts are transmitted over encrypted channels solely to fulfill your request. We do not sell user prompts or use private content to train studio-owned models without explicit disclosure and consent.",
      ],
    },
    {
      num: "05",
      heading: "No sale of data",
      body: [
        "wegrewup never sells, rents, or trades user information with data brokers, advertisers, or third-party marketing platforms.",
      ],
    },
    {
      num: "06",
      heading: "Access, corrections & deletion",
      body: [
        "You may request access to, correction of, or deletion of any correspondence or account record held by wegrewup at any time by writing to hello@tusharkhot.com.",
      ],
    },
  ],
};

export const TERMS_OF_SERVICE: { updated: string; lede: string; sections: LegalSection[] } = {
  updated: "Updated 2026",
  lede: "These terms govern access to the wegrewup website, experimental playground tools, and software published by wegrewup Studio.",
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
        "All visual systems, code-drawn WebGL/Canvas specimens, copy, case studies, and brand marks presented on this site remain the intellectual property of wegrewup Studio and respective clients unless explicitly noted.",
      ],
    },
    {
      num: "03",
      heading: "Client work & engagements",
      body: [
        "Scope, deliverables, timelines, and IP assignment for product design or software engineering engagements are governed separately by signed project statements of work.",
      ],
    },
    {
      num: "04",
      heading: "Pre-release & experimental builds",
      body: [
        "Playground experiments and early beta app builds are shared on an as-is basis to test interaction mechanics and may evolve or be retired without prior notice.",
      ],
    },
    {
      num: "05",
      heading: "Limitation of liability",
      body: [
        "While every release is engineered with care, wegrewup provides public web tools and software without warranties of uninterrupted availability and is not liable for indirect or consequential damages.",
      ],
    },
    {
      num: "06",
      heading: "Contact",
      body: [
        "Questions regarding these terms or licensing inquiries can be directed to hello@tusharkhot.com.",
      ],
    },
  ],
};

