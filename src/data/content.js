/**
 * Every piece of copy on the site lives here.
 * Edit this file and the whole portfolio updates — no component changes needed.
 */

export const profile = {
  firstName: "ABHINAY",
  lastName: "KUMAR",
  initials: "AK",
  email: "abhinyaay@gmail.com",
  location: "Agra, India",
  // The PDF behind the Resume button lives at public/resume.pdf.
  resume: "/resume.pdf",
  // The hero character — a scene published from Spline (Export → Code → React).
  // To change it: publish a new scene and paste its .splinecode URL here.
  splineScene: "https://prod.spline.design/Ng3zv3sWjWqG3EvH/scene.splinecode",
  roles: [
    "FULL-STACK DEVELOPER",
    "AI ENGINEER",
    "AUTOMATION ENGINEER",
    "DATA SCIENTIST",
    "DEVOPS ENGINEER",
  ],
  socials: [
    { name: "Github", url: "https://github.com/abhinyaay", icon: "github" },
    { name: "Linkedin", url: "https://www.linkedin.com/in/abhinyaay", icon: "linkedin" },
  ],
};

/** What the hero robot says; each click moves to the next line. */
export const robotLines = [
  "Hi! Click me, I know things about Abhinay.",
  "He's a software engineer at Socio Tech.",
  "He has 430+ REST endpoints in production.",
  "He wrote enough tests that I sleep at night.",
  "Strangers keep merging his pull requests.",
  "Best Innovator 2023. I was not consulted.",
  "Want the full story? Hit Resume.",
];

export const experience = [
  {
    role: "Software Engineer",
    org: "Socio Tech",
    when: "Aug 2024 — Present",
    summary:
      "Backend services in Java 21 with Spring Boot and Python with FastAPI, from schema design to the deploy on AWS.",
    stats: [
      { value: 430, suffix: "+", label: "REST endpoints" },
      { value: 110, suffix: "", label: "PostgreSQL tables" },
      { value: 928, suffix: "", label: "JUnit & pytest tests" },
      { value: 65, suffix: "", label: "Terraform files" },
    ],
    points: [
      {
        title: "Secure APIs",
        body: "RS256 JWT with short-lived access tokens and rotating refresh tokens, role-based access across 6 roles, and row-level data scoping.",
      },
      {
        title: "Data that stays correct",
        body: "106 JPA entities evolved through 20 Flyway migrations, with trigram search, optimistic versioning and row locks for safe concurrent writes.",
      },
      {
        title: "Payments",
        body: "Razorpay recurring payments with autopay mandates and UPI links, idempotent payment and refund endpoints, prorated invoicing and PDF receipts.",
      },
      {
        title: "Product modules",
        body: "Users, subscriptions, billing, resource allocation, attendance and service requests, with SLA breach flagging and 3-level automatic escalation.",
      },
      {
        title: "Reliability",
        body: "Testcontainers on real PostgreSQL and Redis, Playwright end-to-end runs, a transactional outbox with retry and backoff, and 29 guarded scheduled jobs.",
      },
      {
        title: "Pipeline to production",
        body: "GitHub Actions with static analysis, coverage gates, Trivy image scans and a full-stack smoke test before AWS ECS Fargate. 7 services run in Docker Compose behind Nginx.",
      },
    ],
  },
];

export const honours = [
  { title: "Best Innovator 2023", note: "College award, alongside Tech Leader 2022." },
  {
    title: "Microsoft Student Ambassador",
    note: "Organised 10+ technical workshops on GitHub, Azure, Python and other tools.",
  },
  {
    title: "Top Organizer, Kalrav Hackathon",
    note: "Built a real-time student grievance redressal portal.",
  },
  {
    title: "Founder, Far-Fetchers Student Council",
    note: "Led 15+ campus tech and cultural events.",
  },
  { title: "Organizer, Kalrav Fest", note: "Ran the annual college fest for 2,000+ participants." },
  {
    title: "College Website Revamp",
    note: "Modernised the UI/UX and built a no-code content dashboard for the administration.",
  },
];

export const disciplines = [
  {
    id: "fullstack",
    label: "FULL-STACK",
    headline: "Products end to end, from schema to screen",
    body: "Spring Boot services, React front-ends and .NET pieces stitched together behind one gateway. I care about the parts nobody demos — migrations, auth, error states, the second deploy.",
    skills: [
      "Java",
      "Spring Boot",
      "React",
      "ASP.NET Core",
      "Node.js",
      "REST APIs",
      "WebSocket",
      "WebRTC",
      "MySQL",
      "PostgreSQL",
      "Oracle",
      "Redis",
    ],
  },
  {
    id: "ai",
    label: "AI & AUTOMATION",
    headline: "Systems that do the boring work for you",
    body: "Local-first LLM pipelines, document parsers, computer-vision trainers and bots that click the things I do not want to click. Python, mostly, and a stubborn preference for running models on my own machine.",
    skills: [
      "Python",
      "LLMs",
      "RAG",
      "LangChain",
      "ChromaDB",
      "Ollama",
      "NLP",
      "Scikit-learn",
      "OpenCV",
      "FastAPI",
      "Selenium",
      "Pandas",
      "Bots",
    ],
  },
  {
    id: "devops",
    label: "DEVOPS & DATA",
    headline: "Shipping it, then knowing what it is doing",
    body: "Docker images, Jenkins pipelines and AWS deploys, plus enough SQL tuning to know that the right index beats a bigger instance almost every time.",
    skills: [
      "Docker",
      "Kubernetes",
      "Jenkins",
      "GitHub Actions",
      "AWS",
      "Terraform",
      "Linux",
      "Git",
      "CI/CD",
      "SQL",
      "NumPy",
      "Matplotlib",
      "Jupyter",
    ],
  },
];

export const timeline = [
  {
    title: "Building in Public",
    org: "Orbit Learn · FixGuard",
    year: "NOW",
    body: "Shipping a social learning platform for tech students and a local-first CLI that keeps fast code from becoming a 2 AM incident. Both in the open, bugs and all.",
  },
  {
    title: "PG-CP in Advanced Computing",
    org: "C-DAC, Pune",
    year: "2026",
    body: "Java, Spring Boot, .NET, DBMS, web technologies and operating system internals — the fundamentals, taught the hard way and on a deadline.",
  },
  {
    title: "Full-Stack & DevOps",
    org: "Self-driven",
    year: "2025",
    body: "Spring Boot services, React clients, Docker images, Jenkins pipelines and AWS deploys. Learned that Lambda plus S3 plus CloudWatch changes how you think about servers.",
  },
  {
    title: "Automation & Backend",
    org: "Projects",
    year: "2024",
    body: "A Django restaurant POS with live table management, a cold-email engine, document parsers and booking bots. Python quietly doing the boring work.",
  },
  {
    title: "Web Development",
    org: "Projects",
    year: "2023",
    body: "MERN stack, React apps and REST APIs — and a first real sense of what the word full-stack actually costs you.",
  },
  {
    title: "Data Science & ML",
    org: "Foundations",
    year: "2022",
    body: "First models: house-price prediction, a chatbot, facial-expression song suggestion, and diabetic retinopathy detection as a college mini-project.",
  },
  {
    title: "B.Tech, Computer Science",
    org: "Dr. A.P.J. Abdul Kalam Technical University",
    year: "2020",
    body: "Four years of CSE fundamentals at Agra College, finishing with a diabetic retinopathy detection model. Graduated 2024 with 71.1%, Division I.",
  },
];

export const education = [
  {
    school: "Centre for Development of Advanced Computing (C-DAC)",
    course: "Post Graduate Certificate Program — Advanced Computing (PGCP-AC)",
    place: "Pune, Maharashtra",
    year: "Feb 2026 — Aug 2026",
    note: "Full-stack program covering Core Java & OOP, Data Structures & Algorithms, database technologies (SQL/MySQL, MongoDB) and web-based Java — Servlets, JSP, Hibernate, Spring Boot and microservices.",
  },
  {
    school: "Faculty of Engineering and Technology, Agra College",
    course: "Bachelor of Technology — Computer Science and Engineering",
    place: "Agra · Dr. A.P.J. Abdul Kalam Technical University · 7.86 CGPA, 71.1% (Division I)",
    year: "Aug 2020 — Jul 2024",
    note: "Coursework in Data Structures & Algorithms, Computer Networks, Database Management Systems and Discrete Mathematics. The mini-project was a diabetic retinopathy detection model built on retinal scan imaging.",
  },
];

export const projects = [
  {
    no: "01",
    name: "Orbit Learn",
    category: "Full Stack",
    blurb:
      "A social learning platform for tech students: a Spring Boot core with three ASP.NET Core microservices, real-time chat, multi-party video calls over a self-hosted TURN relay, and Gemini-powered study help and quizzes. Eight containers, deployed through Jenkins.",
    tools: ["Spring Boot", "ASP.NET Core", "React", "MySQL", "Redis", "WebRTC", "Docker", "Jenkins"],
    repo: "https://github.com/abhinyaay/orbitlearn",
    live: null,
  },
  {
    no: "02",
    name: "FixGuard",
    category: "DevTools / Security",
    blurb:
      "A verifiable, local-first CLI that scans, fixes and hardens your code with AI-assisted healing, OWASP checks and instant rollback. Speed is not the enemy — blind confidence is.",
    tools: ["TypeScript", "Node.js", "OWASP", "AST", "CLI"],
    repo: "https://github.com/abhinyaay/fixgaurd",
    live: "https://fixgaurd.online",
  },
  {
    no: "03",
    name: "OpsMesh",
    category: "AI / Multi-agent",
    blurb:
      "Five specialised agents work one support email: one reads it, one looks up the records, one applies policy, one drafts, one waits for a person. Permissions are enforced by the system, so no agent can move money.",
    tools: ["Python", "FastAPI", "WebSockets", "Pydantic", "Claude API", "Docker"],
    repo: "https://github.com/abhinyaay/opsmesh-multi-agent",
    live: null,
    demo: {
      src: "/demos/opsmesh.mp4",
      poster: "/demos/opsmesh.webp",
      caption: "One support email moving through five agents.",
    },
  },
  {
    no: "04",
    name: "IntelliDocs",
    category: "AI / RAG",
    blurb:
      "Upload several PDFs and ask questions in plain language. A retrieval-augmented pipeline chunks and embeds the text, finds the relevant passages in ChromaDB, and has Google Gemini answer from your documents only.",
    tools: ["Python", "FastAPI", "LangChain", "ChromaDB", "Gemini", "React"],
    repo: "https://github.com/abhinyaay/IntelliDocs",
    live: null,
    demo: {
      src: "/demos/intellidocs.mp4",
      poster: "/demos/intellidocs.webp",
      caption: "The follow-up version, which cites the page behind each answer.",
      link: { label: "See its repo", url: "https://github.com/abhinyaay/intellidocs-rag" },
    },
  },
  {
    no: "05",
    name: "Prospector",
    category: "AI / Agents",
    blurb:
      "Reads a prospect's website with a real browser, keeps each fact with its quote and URL, then drafts outreach. It refuses to queue a draft containing a claim the research does not support.",
    tools: ["Python", "Playwright", "Claude API", "FastAPI", "HubSpot", "Docker"],
    repo: "https://github.com/abhinyaay/prospector-agent",
    live: null,
    demo: {
      src: "/demos/prospector.mp4",
      poster: "/demos/prospector.webp",
      caption: "A clean run, then the same run with a made-up claim injected.",
    },
  },
  {
    no: "06",
    name: "SiteWise",
    category: "AI / Chatbot",
    blurb:
      "A support chatbot trained on a company's own site and docs. It answers from that content, and hands over to a human when the source does not cover the question.",
    tools: ["Next.js", "TypeScript", "Claude API", "pgvector", "Postgres", "Docker"],
    repo: "https://github.com/abhinyaay/sitewise-chatbot",
    live: null,
    demo: {
      src: "/demos/sitewise.mp4",
      poster: "/demos/sitewise.webp",
      caption: "Two answers from the site, then an honest handoff.",
    },
  },
  {
    no: "07",
    name: "n8n Automation Hub",
    category: "Automation",
    blurb:
      "One workflow moving records between five systems, with an LLM making the routing call in the middle. Failed records retry, then land in a dead-letter path instead of vanishing.",
    tools: ["n8n", "Claude API", "Webhooks", "Google Sheets", "HubSpot", "Docker"],
    repo: "https://github.com/abhinyaay/n8n-automation-hub",
    live: null,
    demo: {
      src: "/demos/n8nhub.mp4",
      poster: "/demos/n8nhub.webp",
      caption: "Six records through five systems, then the payment provider goes down.",
    },
  },
  {
    no: "08",
    name: "AR Fitness Trainer",
    category: "Computer Vision",
    blurb:
      "A pose-tracking trainer that watches your form through the webcam, counts reps and calls out bad technique before it becomes an injury.",
    tools: ["JavaScript", "MediaPipe", "TensorFlow.js", "Canvas"],
    repo: "https://github.com/abhinyaay/AR-Fitness-Trainer",
    live: null,
  },
  {
    no: "09",
    name: "Restaurant POS",
    category: "Full Stack",
    blurb:
      "A Django point-of-sale built for an actual restaurant floor: live table state, order workflow, kitchen hand-off and billing that has to survive a Friday night.",
    tools: ["Django", "Python", "PostgreSQL", "WebSockets", "Bootstrap"],
    repo: "https://github.com/abhinyaay/restaurant-pos-system",
    live: null,
  },
  {
    no: "10",
    name: "Playback Speed",
    category: "Browser Extension",
    blurb:
      "A lightweight extension that lifts YouTube's 2x ceiling to 4x, with keyboard control and per-site memory. Small tool, used every single day.",
    tools: ["JavaScript", "Chrome APIs", "Manifest V3"],
    repo: "https://github.com/abhinyaay/playback-speed-extension",
    live: null,
  },
];

/**
 * Merged pull requests in other people's projects. The page asks GitHub for the
 * live list; `snapshot` (31 Dec 2026) is what shows until it answers.
 */
export const openSource = {
  user: "abhinyaay",
  since: "2026-01-01",
  snapshot: {
    total: 20,
    projects: [
      {
        repo: "mxsm/rocketmq-rust",
        count: 8,
        latest: "Consolidate FileSegment and retire the public FileSegmentInner trait",
        url: "https://github.com/mxsm/rocketmq-rust/pull/11795",
      },
      {
        repo: "pipefy/ai-toolkit",
        count: 7,
        latest: "fix(sdk): raise a descriptive error on GraphQL request timeout",
        url: "https://github.com/pipefy/ai-toolkit/pull/782",
      },
      {
        repo: "MakazhanAlpamys/Soup",
        count: 2,
        latest: "fix(cli): name the file in gate-command errors and hint the [train] extra",
        url: "https://github.com/MakazhanAlpamys/Soup/pull/1833",
      },
      {
        repo: "anistark/feluda",
        count: 1,
        latest: "fix(licenses): recognise BSD-2/BSD-3 texts that never say BSD",
        url: "https://github.com/anistark/feluda/pull/277",
      },
      {
        repo: "felladrin/MiniSearch",
        count: 1,
        latest: "fix(history): gate clear-all history and its confirmation on all three tables",
        url: "https://github.com/felladrin/MiniSearch/pull/2693",
      },
      {
        repo: "goduni/unihttp",
        count: 1,
        latest: "fix: preserve Omitted singleton across copy, deepcopy and pickle",
        url: "https://github.com/goduni/unihttp/pull/17",
      },
    ],
  },
};

const devicon = (slug, variant = "original") =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${slug}/${slug}-${variant}.svg`;

export const techStack = [
  { name: "Java", icon: devicon("java") },
  { name: "Spring", icon: devicon("spring") },
  { name: "Hibernate", icon: devicon("hibernate") },
  { name: "Python", icon: devicon("python") },
  { name: "JavaScript", icon: devicon("javascript") },
  { name: "TypeScript", icon: devicon("typescript") },
  { name: "C++", icon: devicon("cplusplus") },
  { name: "C", icon: devicon("c") },
  { name: "C#", icon: devicon("csharp") },
  { name: "HTML", icon: devicon("html5") },
  { name: "CSS", icon: devicon("css3") },
  { name: "React", icon: devicon("react") },
  { name: "Node.js", icon: devicon("nodejs") },
  { name: ".NET", icon: devicon("dotnetcore") },
  { name: "Django", icon: devicon("django", "plain") },
  { name: "FastAPI", icon: devicon("fastapi") },
  { name: "Flask", icon: devicon("flask") },
  { name: "Material UI", icon: devicon("materialui") },
  { name: "Tailwind", icon: devicon("tailwindcss") },
  { name: "Bootstrap", icon: devicon("bootstrap") },
  { name: "MySQL", icon: devicon("mysql") },
  { name: "PostgreSQL", icon: devicon("postgresql") },
  { name: "Oracle", icon: devicon("oracle") },
  { name: "MongoDB", icon: devicon("mongodb") },
  { name: "Redis", icon: devicon("redis") },
  { name: "Firebase", icon: devicon("firebase") },
  { name: "Docker", icon: devicon("docker") },
  { name: "Jenkins", icon: devicon("jenkins") },
  { name: "Kubernetes", icon: devicon("kubernetes", "plain") },
  { name: "Terraform", icon: devicon("terraform") },
  { name: "Ansible", icon: devicon("ansible") },
  { name: "GitHub Actions", icon: devicon("githubactions") },
  { name: "Nginx", icon: devicon("nginx") },
  { name: "AWS", icon: devicon("amazonwebservices", "original-wordmark") },
  { name: "Linux", icon: devicon("linux") },
  { name: "Bash", icon: devicon("bash") },
  { name: "Git", icon: devicon("git") },
  { name: "GitHub", icon: devicon("github") },
  { name: "Pandas", icon: devicon("pandas") },
  { name: "NumPy", icon: devicon("numpy") },
  { name: "Matplotlib", icon: devicon("matplotlib") },
  { name: "Scikit-learn", icon: devicon("scikitlearn") },
  { name: "OpenCV", icon: devicon("opencv") },
  { name: "TensorFlow", icon: devicon("tensorflow") },
  { name: "Jupyter", icon: devicon("jupyter") },
  { name: "Selenium", icon: devicon("selenium") },
  { name: "LangChain", icon: "https://cdn.simpleicons.org/langchain" },
  { name: "Google Gemini", icon: "https://cdn.simpleicons.org/googlegemini" },
  { name: "Postman", icon: devicon("postman") },
  { name: "VS Code", icon: devicon("vscode") },
  { name: "Vim", icon: devicon("vim") },
  { name: "Vite", icon: devicon("vitejs") },
  { name: "Vercel", icon: devicon("vercel") },
  { name: "Figma", icon: devicon("figma") },
];
