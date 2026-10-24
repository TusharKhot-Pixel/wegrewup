/**
 * Content for the About page, carried over from the owner's own site.
 * The copy is his, kept as written.
 */

export const ABOUT = {
  name: "Tushar Khot",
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
