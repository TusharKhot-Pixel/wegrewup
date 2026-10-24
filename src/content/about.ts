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
        heading: "A design system built for velocity",
        body: [
          "To support rapid product development across iOS, Android, and web, we crafted an atomic token system. Typography, color hierarchies, and motion primitives were codified into shared libraries, cutting design-to-production turnaround in half.",
        ],
        figure: "Component library and token architecture",
      },
      {
        heading: "Delight in financial micro-interactions",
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

