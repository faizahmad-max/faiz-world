export type DistrictId = 'boisar' | 'campus' | 'tech-city' | 'mumbai';

export interface DistrictMeta {
  id: DistrictId;
  chapter: string;
  name: string;
  subtitle: string;
  headline: string;
  description: string;
  stationName: string;
  stationSubtitle: string;
  stationT: number; // Position along continuous railway spline [0..1)
  cameraTarget: [number, number, number];
  cameraZoom: number;
  accentColor: string;
}

export type SkillLevel = 'Experienced' | 'Practising' | 'Familiar';

export interface SkillGroup {
  category: string;
  description: string;
  items: {
    name: string;
    level: SkillLevel;
  }[];
}

export interface ProjectCaseStudy {
  slug: string;
  buildingId: string;
  buildingName: string;
  district: DistrictId;
  title: string;
  category: string;
  status: string;
  contribution: string;
  shortSummary: string;
  problemStatement: string;
  proposedSolution: string;
  techStack: string[];
  architecture: string[];
  keyFeatures: string[];
  challenges: string[];
  learningOutcomes: string[];
  liveUrl?: string;
  githubUrl?: string;
  accentColor: string;
  focusTarget: [number, number, number];
  focusZoom: number;
  visualTheme: 'ai-lab' | 'startup' | 'cyber' | 'validator' | 'mahaai' | 'hackathon';
}

export interface InteractiveLocation {
  id: string;
  title: string;
  subtitle: string;
  district: DistrictId;
  category: 'About' | 'Education' | 'Skills' | 'Project' | 'Career' | 'Contact';
  position: [number, number, number];
  focusTarget: [number, number, number];
  focusZoom: number;
  projectSlug?: string;
}

export interface SecretEgg {
  id: string;
  title: string;
  hint: string;
  district: DistrictId | 'world';
}

export const PORTFOLIO_PROFILE = {
  brand: 'FAIZ WORLD',
  title: 'From Boisar to Beyond',
  tagline: 'Every destination tells a part of my story.',
  name: 'Faiz Ahmad',
  role: 'AI & ML • Software & Frontend Developer',
  location: 'Boisar, Maharashtra, India',
  introduction:
    "Hey, I'm Faiz Ahmad. A final-year Computer Science and Engineering student specialising in Artificial Intelligence and Machine Learning, exploring the intersection of intelligent systems, software development and cybersecurity.",
  background:
    'Growing up in Boisar and commuting across the Mumbai Suburban corridor shaped my curiosity for engineering systems that connect people at scale. From building responsive web interfaces to researching AI-assisted network posture analysis and computer vision pipelines, I enjoy turning ideas into dependable software.',
  education: {
    degree: 'Bachelor of Engineering',
    major: 'Computer Science and Engineering (Artificial Intelligence and Machine Learning)',
    college: 'Theem College of Engineering, Boisar',
    university: 'University of Mumbai',
    graduationYear: '2027',
    cgpa: '7.4',
    timeline: [
      {
        period: '2023 — Present',
        title: 'B.E. in CSE (AI & ML)',
        institution: 'Theem College of Engineering, Boisar • University of Mumbai',
        detail:
          'Core focus on Machine Learning, Deep Learning, Computer Vision, Natural Language Processing, Software Engineering, and Network Security. Current CGPA: 7.4 (Graduating 2027).',
      },
      {
        period: 'Applied Learning',
        title: 'Smart India Hackathon & Team Prototyping',
        institution: 'National Innovation Track (MahaAI Prototype)',
        detail:
          'Collaborated and led prototype architecture and frontend/AI integration under Smart India Hackathon participation.',
      },
      {
        period: 'Industry & Product Work',
        title: 'Frontend & Full-Stack Product Engineering',
        institution: 'StartupsCult, AI Idea Validator & SecureMailScope',
        detail:
          'Shipped responsive web interfaces with HTML, CSS, JavaScript, and React while building defensive cybersecurity and LLM-powered tools.',
      },
    ],
  },
  interests: [
    'Artificial Intelligence',
    'Machine Learning',
    'Frontend Development',
    'Software Development',
    'Cybersecurity',
    'AI Security',
    'Data Science',
    'Technology and Innovation',
  ],
  careerGoals: [
    'Software Development Engineer',
    'Artificial Intelligence & Machine Learning Engineer',
    'Cybersecurity & AI Security Engineer',
    'Full-Stack Product Builder',
  ],
  links: {
    linkedin: 'https://www.linkedin.com/in/faizahmadfaiz',
    email: 'connectwithfaiz01@gmail.com',
    resumePdfPath: `${import.meta.env.BASE_URL}assets/Faiz_Ahmad_Resume.pdf`,
    photoPath: `${import.meta.env.BASE_URL}assets/faiz-photo.jpg`,
    avatarGlbPath: `${import.meta.env.BASE_URL}assets/faiz-avatar.glb`,
  },
};

export const DISTRICTS: DistrictMeta[] = [
  {
    id: 'boisar',
    chapter: 'Chapter 01 — The Beginning',
    name: 'BOISAR',
    subtitle: 'My Beginning',
    headline: 'Every Journey Starts Somewhere.',
    description:
      'A peaceful coastal-industrial town along the Western Railway corridor — home, community, neighbourhood chai stalls, and where curiosity for technology first took root.',
    stationName: '01. Boisar',
    stationSubtitle: 'My Beginning',
    stationT: 0.055,
    cameraTarget: [-34, 2, 16],
    cameraZoom: 23,
    accentColor: '#D88561',
  },
  {
    id: 'campus',
    chapter: 'Chapter 02 — The Learning Phase',
    name: 'THE CAMPUS',
    subtitle: 'My Education',
    headline: 'Where Curiosity Became Knowledge.',
    description:
      'Theem College of Engineering, Boisar (University of Mumbai) — pursuing B.E. in Computer Science & Engineering (AI & ML), building foundations in algorithms, computer labs, and team hackathons.',
    stationName: '02. Campus',
    stationSubtitle: 'My Education',
    stationT: 0.275,
    cameraTarget: [-24, 2, -20],
    cameraZoom: 23,
    accentColor: '#49795D',
  },
  {
    id: 'tech-city',
    chapter: 'Chapter 03 — The Building Phase',
    name: 'TECH CITY',
    subtitle: 'My Projects',
    headline: 'Turning Ideas Into Reality.',
    description:
      'A district of dedicated studios and labs — each landmark represents a real software, AI, frontend, or cybersecurity system built from concept to working prototype.',
    stationName: '03. Tech City',
    stationSubtitle: 'My Projects',
    stationT: 0.505,
    cameraTarget: [20, 3, -16],
    cameraZoom: 20,
    accentColor: '#477CF6',
  },
  {
    id: 'mumbai',
    chapter: 'Chapter 04 — The Future',
    name: 'MUMBAI',
    subtitle: 'My Future',
    headline: 'The Journey Continues.',
    description:
      'Looking ahead toward the Mumbai waterfront — aiming to contribute to impactful engineering teams in AI/ML, Software Development, and Cybersecurity.',
    stationName: '04. Mumbai',
    stationSubtitle: 'My Future',
    stationT: 0.725,
    cameraTarget: [32, 3, 20],
    cameraZoom: 21,
    accentColor: '#78BDD2',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Programming Languages',
    description: 'Core languages used across coursework, algorithms, and production projects.',
    items: [
      { name: 'Python', level: 'Experienced' },
      { name: 'JavaScript', level: 'Experienced' },
      { name: 'Java', level: 'Practising' },
      { name: 'C', level: 'Practising' },
      { name: 'C++', level: 'Practising' },
    ],
  },
  {
    category: 'Frontend Development',
    description: 'Crafting responsive, accessible, and interactive user interfaces.',
    items: [
      { name: 'HTML5', level: 'Experienced' },
      { name: 'CSS3', level: 'Experienced' },
      { name: 'JavaScript', level: 'Experienced' },
      { name: 'React.js', level: 'Practising' },
    ],
  },
  {
    category: 'Backend & APIs',
    description: 'Server-side application logic and RESTful service integration.',
    items: [
      { name: 'Node.js', level: 'Practising' },
      { name: 'Express.js', level: 'Practising' },
      { name: 'REST APIs', level: 'Practising' },
    ],
  },
  {
    category: 'AI & Machine Learning',
    description: 'Academic specialisation and applied intelligent system prototypes.',
    items: [
      { name: 'Machine Learning', level: 'Practising' },
      { name: 'Deep Learning', level: 'Practising' },
      { name: 'Computer Vision', level: 'Practising' },
      { name: 'Natural Language Processing', level: 'Familiar' },
    ],
  },
  {
    category: 'Tools & Security',
    description: 'Development workflows, containers, CI tooling, and security inspection.',
    items: [
      { name: 'Git', level: 'Experienced' },
      { name: 'GitHub', level: 'Experienced' },
      { name: 'VS Code', level: 'Experienced' },
      { name: 'Docker', level: 'Familiar' },
      { name: 'Jenkins', level: 'Familiar' },
      { name: 'Burp Suite', level: 'Familiar' },
    ],
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    slug: 'ai-idea-validator',
    buildingId: 'building-validator',
    buildingName: 'AI Idea Validator Studio',
    district: 'tech-city',
    title: 'AI Idea Validator',
    category: 'AI & Product Engineering',
    status: 'Live Web Application',
    contribution: 'Concept, Full-Stack Web UI & LLM Evaluation Prompt Architecture',
    shortSummary:
      'An interactive AI evaluation studio that stress-tests startup concepts with direct, unfiltered viability analysis instead of sugarcoated praise.',
    problemStatement:
      'Early-stage builders often receive overly polite feedback from friends or generic chatbots, leading to wasted build cycles on unvalidated assumptions.',
    proposedSolution:
      'Created a focused web application that accepts a startup or app concept and runs structured LLM critique to highlight market friction, structural gaps, and differentiation needs.',
    techStack: ['React / Web Frontend', 'JavaScript', 'LLM Evaluation API', 'Vercel Deployment'],
    architecture: [
      'User submits concept prompt or spins a random concept generator',
      'Prompt pipeline enforces direct, analytical critique criteria',
      'Structured evaluation sections render market, risk, and execution takeaways',
    ],
    keyFeatures: [
      'Direct, no-sugarcoating viability critique',
      'Random startup concept generator for instant brainstorming',
      'Fast, clean web interface hosted on Vercel',
    ],
    challenges: [
      'Steering LLM outputs away from generic flattery toward concrete, constructive critique.',
      'Designing a minimal single-screen flow so founders get insight in seconds.',
    ],
    learningOutcomes: [
      'Structured prompt engineering for deterministic analytical tone.',
      'Shipping and iterating a live AI web product end-to-end on Vercel.',
    ],
    liveUrl: 'https://aivalidatorr.vercel.app/',
    accentColor: '#F7D681',
    focusTarget: [10, 3, -24],
    focusZoom: 34,
    visualTheme: 'validator',
  },
  {
    slug: 'startupscult',
    buildingId: 'building-startup-tower',
    buildingName: 'Startup Tower',
    district: 'tech-city',
    title: 'StartupsCult',
    category: 'Frontend Development',
    status: 'Live Production Website',
    contribution: 'Frontend Development using HTML5, CSS3, and JavaScript',
    shortSummary:
      'Contributed responsive frontend engineering for StartupsCult, an active startup intelligence and opportunity discovery platform.',
    problemStatement:
      'Founders and engineers tracking active startups, funding signals, and verified engineering roles need clean, fast, scannable web interfaces.',
    proposedSolution:
      'Built structured, responsive frontend layouts and interactive UI components using semantic HTML, modular CSS, and vanilla JavaScript.',
    techStack: ['HTML5', 'CSS3', 'JavaScript', 'Responsive UI Design'],
    architecture: [
      'Semantic HTML structure optimised for readability and layout clarity',
      'Custom CSS grid/flexbox system for multi-device responsiveness',
      'Interactive client-side filtering and navigation behaviour in JavaScript',
    ],
    keyFeatures: [
      'Clean, fast-loading frontend without unnecessary bloat',
      'Responsive directory and card layouts across desktop and mobile viewports',
      'Consistent typography and visual hierarchy for data-dense startup listings',
    ],
    challenges: [
      'Maintaining visual clarity across dense directory entries on smaller viewports.',
      'Writing clean, maintainable vanilla JS interactions.',
    ],
    learningOutcomes: [
      'Production frontend craftsmanship with core web standards (HTML/CSS/JS).',
      'Collaborating around real product layout and UX requirements.',
    ],
    liveUrl: 'https://www.startupscult.com/',
    accentColor: '#477CF6',
    focusTarget: [20, 5, -24],
    focusZoom: 33,
    visualTheme: 'startup',
  },
  {
    slug: 'securemailscope',
    buildingId: 'building-cyber-hq',
    buildingName: 'Cybersecurity Headquarters',
    district: 'tech-city',
    title: 'SecureMailScope',
    category: 'Cybersecurity & AI Security',
    status: 'Active Prototype / Research Build',
    contribution: 'Architecture Design, Defensive Packet Analysis Pipeline & AI Posture Assessment',
    shortSummary:
      'AI-assisted cryptographic security posture assessment tool analysing captured network traffic through a structured defensive pipeline.',
    problemStatement:
      'Auditing email and transport cryptographic configurations manually from raw packet captures is time-consuming and prone to overlooking weak cipher or certificate chains.',
    proposedSolution:
      'Designed a structured defensive assessment workflow that inspects PCAP captures, classifies transport security posture, and generates prioritised remediation guidance.',
    techStack: ['Python', 'PCAP / Packet Inspection', 'TLS & Certificate Analysis', 'AI-Assisted Reporting'],
    architecture: [
      '1. PCAP Analysis — Parse captured network packet streams safely offline',
      '2. Protocol Identification — Detect mail & transport protocols in observed flows',
      '3. TLS Assessment — Inspect handshake versions and cipher negotiation',
      '4. Certificate Analysis — Check validity windows, chain structure, and key posture',
      '5. Risk Classification — Categorise findings by defensive severity',
      '6. Prioritised Reporting — Produce actionable, AI-assisted remediation summaries',
    ],
    keyFeatures: [
      'Strictly defensive, read-only posture inspection on packet captures',
      'Six-stage deterministic pipeline from PCAP ingestion to risk classification',
      'Clear prioritised reporting for engineering & security review',
    ],
    challenges: [
      'Ensuring AI-generated summaries stay strictly grounded in observed packet metadata.',
      'Structuring TLS and certificate findings clearly for non-specialist developers.',
    ],
    learningOutcomes: [
      'Practical cryptographic protocol inspection and defensive security engineering.',
      'Combining deterministic security parsers with AI-assisted explanation layers.',
    ],
    accentColor: '#2B5B84',
    focusTarget: [31, 4, -21],
    focusZoom: 34,
    visualTheme: 'cyber',
  },
  {
    slug: 'mahaai',
    buildingId: 'building-mahaai',
    buildingName: 'MahaAI Innovation Centre',
    district: 'tech-city',
    title: 'MahaAI',
    category: 'AI & Smart India Hackathon Prototype',
    status: 'Hackathon Prototype (Live Demo)',
    contribution: 'Prototype Engineering, Team Collaboration & Web Interface Integration',
    shortSummary:
      'Smart India Hackathon prototype web application showcasing accessible AI workflows built under rapid national-hackathon iteration.',
    problemStatement:
      'Translating complex domain requirements into a functional, usable AI prototype within tight hackathon timelines requires clear scoping and reliable integration.',
    proposedSolution:
      'Engineered an interactive web prototype deployed on Vercel demonstrating the team’s proposed AI workflow with clear user-facing controls.',
    techStack: ['React / Web Frontend', 'JavaScript', 'AI Workflow Prototype', 'Vercel'],
    architecture: [
      'Responsive web client structured for live hackathon jury demonstrations',
      'Modular prompt/workflow layer connecting user inputs to structured AI outputs',
      'Deployed edge-ready build on Vercel for rapid testing and sharing',
    ],
    keyFeatures: [
      'End-to-end interactive demonstration built for Smart India Hackathon',
      'Clean UI designed for clarity during live pitch & technical review',
      'Fast cloud deployment accessible via browser',
    ],
    challenges: [
      'Coordinating frontend, AI logic, and presentation storytelling under strict time constraints.',
    ],
    learningOutcomes: [
      'Rapid prototyping, team leadership, and scope discipline in national hackathon settings.',
    ],
    liveUrl: 'https://mahaai.vercel.app/',
    accentColor: '#78BDD2',
    focusTarget: [13, 3, -11],
    focusZoom: 34,
    visualTheme: 'mahaai',
  },
  {
    slug: 'ai-research-lab',
    buildingId: 'building-ai-lab',
    buildingName: 'AI Research Laboratory',
    district: 'tech-city',
    title: 'AI Financial Advisor & YOLOv8 Vision',
    category: 'AI, Machine Learning & Computer Vision',
    status: 'Applied ML & Vision Projects',
    contribution: 'Model Integration, Python Pipeline & Interface Development',
    shortSummary:
      'A pair of applied intelligent system builds combining personal finance guidance with real-time YOLOv8 computer vision person detection.',
    problemStatement:
      'Exploring both structured decision-support (financial guidance) and real-time spatial perception (person detection) across distinct AI subfields.',
    proposedSolution:
      'Built an AI-Powered Financial Advisor for structured budgeting/planning insights alongside a real-time Person Detection pipeline powered by YOLOv8.',
    techStack: ['Python', 'YOLOv8', 'Computer Vision', 'Deep Learning', 'NLP / LLM Workflows'],
    architecture: [
      'AI Financial Advisor: User financial context -> structured advisory prompts -> clear guidance',
      'YOLOv8 Detection: Video/frame input -> YOLOv8 inference -> bounding-box person localisation',
    ],
    keyFeatures: [
      'Dual-track exploration of applied NLP/advisory AI and real-time Computer Vision',
      'Real-time person detection inference using YOLOv8 architecture',
      'Alongside the AI Idea Validator inside the AI Research Lab showcase',
    ],
    challenges: [
      'Balancing detection accuracy and frame throughput during computer vision testing.',
      'Keeping financial advisory outputs practical, cautious, and easy to understand.',
    ],
    learningOutcomes: [
      'Hands-on fluency across Computer Vision (YOLOv8) and applied LLM systems.',
    ],
    accentColor: '#D88561',
    focusTarget: [24, 3, -11],
    focusZoom: 34,
    visualTheme: 'ai-lab',
  },
  {
    slug: 'hackathon-arena',
    buildingId: 'building-hackathon',
    buildingName: 'Hackathon Arena',
    district: 'tech-city',
    title: 'Smart India Hackathon & Team Leadership',
    category: 'Hackathons & Engineering Leadership',
    status: 'Verified Participation',
    contribution: 'Team Leadership, Architecture Coordination & Prototype Delivery',
    shortSummary:
      'Showcasing collaborative engineering, problem framing, and prototype execution from participating and leading teams in Smart India Hackathon.',
    problemStatement:
      'Hackathons demand turning an ambiguous problem statement into a working, demonstrable technical solution with a multidisciplinary student team.',
    proposedSolution:
      'Led team task breakdown, aligned frontend and AI integration milestones, and delivered working live prototypes for evaluation.',
    techStack: ['System Design', 'Full-Stack Prototyping', 'Git & GitHub', 'Team Coordination'],
    architecture: [
      'Problem decomposition & feasibility triage',
      'Parallel frontend + AI/backend sprint execution',
      'Live stage demonstration & technical Q&A',
    ],
    keyFeatures: [
      'Cross-functional student team leadership',
      'Hands-on prototyping under deadline pressure',
      'Built and deployed functional web demos (including MahaAI)',
    ],
    challenges: [
      'Synchronising multiple contributors and keeping scope realistic for a live demo.',
    ],
    learningOutcomes: [
      'Technical leadership, clear communication, and shipping reliable MVPs under pressure.',
    ],
    accentColor: '#49795D',
    focusTarget: [34, 3, -10],
    focusZoom: 33,
    visualTheme: 'hackathon',
  },
];

export const INTERACTIVE_LOCATIONS: InteractiveLocation[] = [
  {
    id: 'my-home',
    title: 'My Home',
    subtitle: 'About Me • Boisar',
    district: 'boisar',
    category: 'About',
    position: [-40, 4.2, 20],
    focusTarget: [-40, 2.2, 20],
    focusZoom: 34,
  },
  {
    id: 'theem-college',
    title: 'Theem College',
    subtitle: 'Education • B.E. CSE (AI & ML)',
    district: 'campus',
    category: 'Education',
    position: [-29, 5.2, -23],
    focusTarget: [-28, 2.5, -22],
    focusZoom: 32,
  },
  {
    id: 'computer-lab',
    title: 'Computer Lab',
    subtitle: 'Technical Skills',
    district: 'campus',
    category: 'Skills',
    position: [-16, 4.0, -17],
    focusTarget: [-16, 2.0, -17],
    focusZoom: 35,
  },
  {
    id: 'building-ai-lab',
    title: 'AI Research Lab',
    subtitle: 'Financial Advisor & YOLOv8',
    district: 'tech-city',
    category: 'Project',
    position: [24, 5.9, -10.5],
    focusTarget: [24, 2.5, -11],
    focusZoom: 34,
    projectSlug: 'ai-research-lab',
  },
  {
    id: 'building-startup-tower',
    title: 'Startup Tower',
    subtitle: 'StartupsCult',
    district: 'tech-city',
    category: 'Project',
    position: [20.5, 9.6, -24.5],
    focusTarget: [20, 4.0, -24],
    focusZoom: 33,
    projectSlug: 'startupscult',
  },
  {
    id: 'building-cyber-hq',
    title: 'Cybersecurity HQ',
    subtitle: 'SecureMailScope',
    district: 'tech-city',
    category: 'Project',
    position: [32.5, 6.4, -21],
    focusTarget: [31, 3.0, -21],
    focusZoom: 34,
    projectSlug: 'securemailscope',
  },
  {
    id: 'building-validator',
    title: 'Idea Validator Studio',
    subtitle: 'AI Idea Validator',
    district: 'tech-city',
    category: 'Project',
    position: [8.5, 6.2, -24.5],
    focusTarget: [10, 2.5, -24],
    focusZoom: 34,
    projectSlug: 'ai-idea-validator',
  },
  {
    id: 'building-mahaai',
    title: 'MahaAI Centre',
    subtitle: 'SIH Prototype',
    district: 'tech-city',
    category: 'Project',
    position: [12, 5.4, -10.5],
    focusTarget: [13, 2.5, -11],
    focusZoom: 34,
    projectSlug: 'mahaai',
  },
  {
    id: 'building-hackathon',
    title: 'Hackathon Arena',
    subtitle: 'SIH & Leadership',
    district: 'tech-city',
    category: 'Project',
    position: [35.5, 5.2, -9.5],
    focusTarget: [34, 2.2, -10],
    focusZoom: 33,
    projectSlug: 'hackathon-arena',
  },
  {
    id: 'future-office',
    title: 'Future Office',
    subtitle: 'Career Aspirations',
    district: 'mumbai',
    category: 'Career',
    position: [28, 9.2, 18],
    focusTarget: [28, 4.0, 18],
    focusZoom: 33,
  },
  {
    id: 'contact-tower',
    title: 'Contact Tower',
    subtitle: 'Connect & Resume',
    district: 'mumbai',
    category: 'Contact',
    position: [39, 9.8, 22],
    focusTarget: [39, 4.5, 22],
    focusZoom: 33,
  },
];

export const SECRET_EGGS: SecretEgg[] = [
  { id: 'train-horn', title: 'Western Line Horn', hint: 'Click the moving Mumbai local train', district: 'world' },
  { id: 'auto-rickshaw', title: 'Meter Down!', hint: 'Click an auto-rickshaw in Boisar', district: 'boisar' },
  { id: 'dog-wag', title: 'Good Boy', hint: 'Click the friendly neighbourhood dog', district: 'boisar' },
  { id: 'tea-steam', title: 'Cutting Chai', hint: 'Click the Boisar tea stall', district: 'boisar' },
  { id: 'avatar-wave', title: 'Hello Visitor', hint: 'Click Faiz’s 3D character', district: 'world' },
  { id: 'cricket-shot', title: 'Sixer!', hint: 'Click the Boisar cricket pitch', district: 'boisar' },
  { id: 'boat-sail', title: 'Harbour Breeze', hint: 'Click a boat on the Mumbai sea', district: 'mumbai' },
  { id: 'dish-rotate', title: 'Signal Locked', hint: 'Click the Contact Tower satellite dish', district: 'mumbai' },
  { id: 'lab-screens', title: 'Lab Booted', hint: 'Click the Campus Computer Lab', district: 'campus' },
  { id: 'moon-day', title: 'Sunrise Express', hint: 'Click the Moon in Night mode', district: 'world' },
  { id: 'logo-home', title: 'Back to Origins', hint: 'Click the FA monogram at top-left', district: 'world' },
];
