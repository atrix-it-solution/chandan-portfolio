// All portfolio content lives here. Edit this file to change text, projects or links.

export const site = {
  // Public address of the live site. Change this if you add a custom domain.
  url: "https://chandan-portfolio-0b0q.onrender.com",
  name: "Chandan",
  role: "Full Stack Developer",
  email: "chandansharma56100@gmail.com",
  whatsapp: "917380143915",
  github: "https://github.com/atrix-it-solution",
  location: "India · Remote, worldwide",
  intro:
    "I'm a Full Stack Developer with 5+ years of experience building websites and web apps that work as good as they look. I work across HTML, CSS, JavaScript, React, Next.js, Node.js, Laravel and WordPress, and I've delivered many projects for clients. Now I'm going independent as a freelancer, offering premium-quality work at fair, honest prices: you pay for the best result, nothing more.",
  roles: [
    "Full Stack Developer",
    "React & Next.js Dev",
    "Laravel Developer",
    "WordPress Expert",
  ],
};

export const waLink = (
  msg = "Hi Chandan, I have a project in mind and I'd love to talk.",
) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;

export type CategorySlug =
  | "web-development"
  | "full-stack-apps"
  | "laravel-php"
  | "wordpress-plugins";

export type Category = {
  slug: CategorySlug;
  title: string;
  plate: string;
  color: string;
  blurb: string;
  bullets: string[];
};

export const categories: Category[] = [
  {
    slug: "web-development",
    title: "Web Development",
    plate: "WEB\nDEVELOPER",
    color: "#2f6bd8",
    blurb:
      "Fast, animated, responsive websites, designed to convert visitors and built to last.",
    bullets: ["Business & agency sites", "Landing pages", "Motion & interactions"],
  },
  {
    slug: "full-stack-apps",
    title: "Full Stack Apps",
    plate: "FULL STACK\nAPPS",
    color: "#6c6a92",
    blurb:
      "Web apps with real backends: auth, dashboards, databases, payments and realtime features.",
    bullets: ["SaaS tools & dashboards", "CRMs & booking systems", "APIs & realtime"],
  },
  {
    slug: "laravel-php",
    title: "Laravel & PHP",
    plate: "LARAVEL\n& PHP",
    color: "#86b894",
    blurb:
      "Robust Laravel platforms, from e-commerce stores to admin panels and Laravel + React apps.",
    bullets: ["E-commerce stores", "Admin panels", "Laravel + React (Inertia)"],
  },
  {
    slug: "wordpress-plugins",
    title: "WordPress & Plugins",
    plate: "WORDPRESS\n& PLUGINS",
    color: "#e8742c",
    blurb:
      "Custom WordPress themes, WooCommerce stores and plugins built from scratch, not page-builder bloat.",
    bullets: ["Custom themes", "WooCommerce", "Custom plugins"],
  },
];

export type MockKind = "mail" | "health" | "chat" | "crm" | "plugin" | "food" | "social" | "code";

export type Project = {
  slug: string;
  name: string;
  script: string; // italic subtitle word(s)
  kind: string; // small mono label
  description: string;
  tags: string[];
  category: CategorySlug;
  live?: string;
  repo?: string; // only public repos
  shot?: string; // screenshot in /public
  mock?: MockKind; // generated screen when there is no screenshot
  accent: string;
  featured?: boolean;
};

const gh = (r: string) => `https://github.com/atrix-it-solution/${r}`;

export const projects: Project[] = [
  {
    slug: "apatrix",
    name: "Apatrix IT Solutions",
    script: "Agency website",
    kind: "WEBSITE · IT AGENCY",
    description:
      "Website for an IT services company: a bold motion-driven frontend with GSAP and smooth scrolling, an admin CMS for content, and a Node.js + MongoDB API behind it.",
    tags: ["React", "GSAP", "Lenis", "Node.js", "Express", "MongoDB"],
    category: "web-development",
    live: "https://apatrixitsolutions.com/",
    shot: "/shots/apatrix.webp",
    accent: "#22c3a6",
    featured: true,
  },
  {
    slug: "brandspire",
    name: "Brandspire Growth",
    script: "Marketing agency",
    kind: "WEBSITE · DIGITAL MARKETING",
    description:
      "Website for a US digital marketing agency, with a built-in blog CMS, secure admin auth, rich-text editor and lead capture that lands straight in the inbox.",
    tags: ["Next.js", "Prisma", "PostgreSQL", "NextAuth", "Tailwind"],
    category: "web-development",
    live: "https://brandspiregrowth.com/",
    repo: gh("brandspire"),
    shot: "/shots/brandspire.webp",
    accent: "#d4a24c",
    featured: true,
  },
  {
    slug: "kaveri-grand",
    name: "Kaveri Grand",
    script: "Hotel booking",
    kind: "WEB APP · HOSPITALITY",
    description:
      "Hotel & resort booking platform: browse rooms and suites, pick destination, dates and guests, and book directly with instant confirmation.",
    tags: ["React", "Node.js", "Booking engine", "REST API"],
    category: "full-stack-apps",
    live: "https://hotal-book-rooms.onrender.com/",
    shot: "/shots/hotel.webp",
    accent: "#c9a46a",
    featured: true,
  },
  {
    slug: "bulkmailer",
    name: "BulkMailer",
    script: "Email at scale",
    kind: "SAAS · EMAIL MARKETING",
    description:
      "Bulk email platform: upload contact lists, design campaigns, send at scale through your own SMTP and track opens and clicks from one dashboard.",
    tags: ["Next.js", "Node.js", "SMTP", "Queues", "Dashboard"],
    category: "full-stack-apps",
    live: "https://bulkmailer.online/",
    repo: gh("BulkMailer"),
    mock: "mail",
    accent: "#ff5a1f",
    featured: true,
  },
  {
    slug: "vsipl",
    name: "VSIPL",
    script: "E-commerce store",
    kind: "E-COMMERCE · LARAVEL",
    description:
      "Online store for garments, grocery, food essentials and accessories, with cart, wishlist, offers and a full admin dashboard for orders and inventory.",
    tags: ["Laravel", "PHP", "MySQL", "Bootstrap", "Admin panel"],
    category: "laravel-php",
    live: "https://thevsipl.com/",
    repo: gh("vsipl"),
    shot: "/shots/vsipl.webp",
    accent: "#b0603f",
    featured: true,
  },
  {
    slug: "ryvr",
    name: "RYVR",
    script: "Healthcare platform",
    kind: "WEB APP · HEALTHCARE",
    description:
      "Healthcare platform for Nano Healthcare, built with Laravel and React through Inertia, with passkey login, a rich content editor and a clean component system.",
    tags: ["Laravel", "React", "Inertia", "Tailwind", "Passkeys"],
    category: "laravel-php",
    live: "https://ryvr-demo.nanohealthcare.co.in/",
    repo: gh("ryvr"),
    mock: "health",
    accent: "#3fb8c9",
    featured: true,
  },
  {
    slug: "lapinoz",
    name: "La Pino'z Ordering",
    script: "WhatsApp ordering",
    kind: "FULL STACK · FOOD ORDERING",
    description:
      "WhatsApp-style pizza ordering platform with a complete admin dashboard, realtime order updates, a WhatsApp Cloud API layer and Razorpay / Cashfree payments.",
    tags: ["React 19", "Node.js", "SQLite", "SSE realtime", "Razorpay"],
    category: "full-stack-apps",
    mock: "food",
    accent: "#e23b3b",
  },
  {
    slug: "mailcheckpro",
    name: "MailCheckPro",
    script: "Email verification",
    kind: "SAAS · EMAIL TOOLS",
    description:
      "Email verification tool that cleans contact lists before you send: syntax, domain and mailbox checks to cut bounces and protect sender reputation.",
    tags: ["TypeScript", "Node.js", "SMTP checks"],
    category: "full-stack-apps",
    mock: "mail",
    accent: "#4f7cff",
  },
  {
    slug: "newcrm",
    name: "Apatrix CRM",
    script: "Custom CRM",
    kind: "WEB APP · CRM",
    description:
      "Custom CRM for managing leads, clients, projects and follow-ups, built around the team's real sales workflow.",
    tags: ["React", "Node.js", "MongoDB", "Dashboard"],
    category: "full-stack-apps",
    repo: gh("newcrm-apatrix"),
    mock: "crm",
    accent: "#8b6cff",
  },
  {
    slug: "real-chat",
    name: "Real Chat",
    script: "Realtime messaging",
    kind: "WEB APP · REALTIME",
    description: "Realtime chat app with instant messaging, online presence and conversation history.",
    tags: ["React", "Node.js", "WebSockets"],
    category: "full-stack-apps",
    repo: gh("real-chat"),
    mock: "chat",
    accent: "#2fbf71",
  },
  {
    slug: "instaclone",
    name: "Instaclone",
    script: "Social app",
    kind: "WEB APP · SOCIAL",
    description: "Instagram-style social app with posts, likes, comments, profiles and a scrolling feed.",
    tags: ["React", "Node.js", "MongoDB"],
    category: "full-stack-apps",
    repo: gh("instaclone"),
    mock: "social",
    accent: "#e1306c",
  },
  {
    slug: "food-app",
    name: "Food App",
    script: "Order online",
    kind: "WEB APP · FOOD",
    description: "Food ordering app with menu browsing, cart and checkout flow.",
    tags: ["React", "Node.js"],
    category: "full-stack-apps",
    repo: gh("food-app"),
    mock: "food",
    accent: "#f59e0b",
  },
  {
    slug: "visa-application",
    name: "Visa Application",
    script: "Online applications",
    kind: "WEB APP · FORMS",
    description: "Online visa application system with multi-step forms, document uploads and application tracking.",
    tags: ["PHP", "MySQL", "Forms"],
    category: "laravel-php",
    repo: gh("visa-application"),
    mock: "crm",
    accent: "#2563eb",
  },
  {
    slug: "atrix-laravel",
    name: "Atrix Laravel Project",
    script: "Laravel platform",
    kind: "LARAVEL · PLATFORM",
    description: "Laravel application with authentication, role-based admin panel and CRUD modules.",
    tags: ["Laravel", "PHP", "MySQL"],
    category: "laravel-php",
    repo: gh("atrix-laravel-project"),
    mock: "code",
    accent: "#f05340",
  },
  {
    slug: "faq-plugin",
    name: "FAQ Plugin",
    script: "WordPress plugin",
    kind: "WORDPRESS · PLUGIN",
    description: "Custom WordPress plugin for beautiful, accessible FAQ accordions, managed from the admin and placed anywhere with a shortcode.",
    tags: ["WordPress", "PHP", "JavaScript"],
    category: "wordpress-plugins",
    repo: gh("faq-plugin"),
    mock: "plugin",
    accent: "#21759b",
  },
  {
    slug: "carousel-slider",
    name: "Carousel Slider",
    script: "WordPress plugin",
    kind: "WORDPRESS · PLUGIN",
    description: "Lightweight WordPress carousel / slider plugin with admin settings, autoplay and responsive breakpoints.",
    tags: ["WordPress", "PHP", "JavaScript"],
    category: "wordpress-plugins",
    repo: gh("carousel-slider-plugin"),
    mock: "plugin",
    accent: "#e8742c",
  },
  {
    slug: "water-animation",
    name: "Water Animation",
    script: "Creative experiment",
    kind: "CREATIVE · WEBGL",
    description: "Interactive water ripple animation experiment, the kind of detail that makes a site feel alive.",
    tags: ["JavaScript", "Canvas", "Animation"],
    category: "web-development",
    repo: gh("try-water-animation"),
    mock: "code",
    accent: "#38bdf8",
  },
];

export const stack = [
  "HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Express",
  "Laravel", "PHP", "WordPress", "WooCommerce", "MySQL", "MongoDB", "PostgreSQL", "Prisma",
  "Tailwind CSS", "Bootstrap", "GSAP", "Framer Motion", "Three.js", "Redux", "REST APIs",
  "Inertia.js", "Git", "Vercel", "Render", "Razorpay",
];

export type Story = {
  big: string;
  range: string;
  role: string;
  org: string;
  points: string[];
};

export const story: Story[] = [
  {
    big: "2026",
    range: "2026 — PRESENT",
    role: "Independent Freelancer",
    org: "Working for myself · remote-first",
    points: [
      "Websites, web apps and WordPress builds for clients worldwide.",
      "Direct collaboration, honest pricing and fast delivery.",
    ],
  },
  {
    big: "2021",
    range: "2021 — 2026",
    role: "Full Stack Developer",
    org: "Apatrix IT Solution",
    points: [
      "Built agency sites, CRMs, booking platforms and e-commerce stores.",
      "Shipped with React, Next.js, Node.js, Laravel and WordPress.",
      "Owned projects end to end: from design handoff to deployment and maintenance.",
    ],
  },
  {
    big: "B.Sc",
    range: "EDUCATION",
    role: "B.Sc, AI & Data Science",
    org: "Graduation",
    points: ["Bachelor of Science in Artificial Intelligence & Data Science."],
  },
];
