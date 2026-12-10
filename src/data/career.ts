/**
 * Every role on the career page, in display order within each lane.
 *
 * lane "head"  → the current role, at the top of the tree
 * lane "main"  → the technical trunk, straight down the middle
 * lane "left"  / "right" → the side branches that fork from the current role
 *
 * Photos live in /public/media/career/jobs/<id>.jpg. Drop in a file with the
 * same name to replace a placeholder.
 */

export type Lane = "head" | "main" | "left" | "right";

export interface Job {
  id: string;
  lane: Lane;
  title: string;
  company: string;
  dates: string;
  location: string;
  /** One line, shown first when the box is opened. */
  summary: string;
  /** Two or three short points. */
  bullets: string[];
  /** Skills / stack, shown as chips. */
  tags: string[];
}

// Placeholder text is marked TODO: swap in your own words. Keep each id as it is.
export const JOBS: Job[] = [
  {
    id: "solutions-architect-ascendance",
    lane: "head",
    title: "Solutions Architect",
    company: "Ascendance Foundry",
    dates: "Jan 2026 – present",
    location: "Toronto, ON",
    summary: "Bridging client, business and engineering teams to shift focus from raw engineering speed to strategic AI engineering.",
    bullets: [
      "Architect secure edge-to-cloud data ecosystems: embedded firmware telemetry through ETL/ELT pipelines to downstream UI, with RBAC/IAM governance",
      "Focus on oil/gas, metal manufacturing and legal industries, primarily on Azure",
      "Mentor teams on responsible AI adoption through operations consulting, without compromising cybersecurity",
    ],
    tags: ["Technical Architecture", "Change Management", "Azure", "ETL/ELT", "RBAC/IAM"],
  },

  {
    id: "product-owner-retainly",
    lane: "main",
    title: "Product Owner",
    company: "Retainly",
    dates: "Sep 2025 – Jan 2026",
    location: "Toronto, ON",
    summary: "Brought the product from early concept to onboarding real users on a working platform.",
    bullets: ["Took the product from concept to real users", "Platform accepted into Antler"],
    tags: ["Product Management", "Technical Translation"],
  },
  {
    id: "fullstack-engineer-retainly",
    lane: "main",
    title: "Founding Full-Stack Engineer",
    company: "Retainly",
    dates: "Jul 2025 – Jan 2026",
    location: "Toronto, ON",
    summary: "Built foundational end-to-end features for a real estate client-care and vendor-booking SaaS platform.",
    bullets: [
      "Learned the speed of AI engineering by shipping full-stack features",
      "Deployed with Vercel and Render",
    ],
    tags: ["Next.js", "TypeScript", "AWS", "Redis", "PostgreSQL", "FastAPI", "OpenAI API"],
  },
  {
    id: "automation-dev-johnson-controls",
    lane: "main",
    title: "Automation Software Developer",
    company: "Johnson Controls",
    dates: "May 2023 – May 2024",
    location: "Concord, ON",
    summary: "Led an automation migration for security control panel test suites.",
    bullets: [
      "Converted 50+ test cases from Java-based Selenium to JS-based Cypress on MacOS",
      "Cut execution time by 50% on average",
      "Voluntarily took on the Scrum Master role",
    ],
    tags: ["Automation", "AWS", "Cypress", "Selenium", "Scrum"],
  },
  {
    id: "mobile-dev-snappy",
    lane: "main",
    title: "Mobile Software Developer",
    company: "Snappy",
    dates: "Apr 2022 – Sep 2022",
    location: "Richmond Hill, ON",
    summary: "Business Analyst and Mobile Software Developer on POS and SaaS platforms for restaurants.",
    bullets: [
      "Gathered requirements directly from restaurant managers (B2B) and managed development timelines",
      "Designed, built and deployed a cross-platform QR-based takeout ordering system",
      "Led the sales effort that converted 40% of existing clients to the new SaaS solution",
    ],
    tags: ["Project Management", "Software Development", "B2B"],
  },
  {
    id: "computing-queens",
    lane: "main",
    title: "Computing Honours, Software Design",
    company: "Queen's University",
    dates: "2020 – 2025",
    location: "Kingston, ON",
    summary: "Bachelor of Computing Honours, Specialization in Software Design (with internship). 3.7 GPA.",
    bullets: [
      "Queen's University Excellence Scholarship",
      "Dean's Honour List 2021, 2023, 2025",
      "Climbing Club, Varsity Equestrian, Outdoors Club, intramural champion, student-run theatre",
    ],
    tags: ["Data Analytics", "Artificial Intelligence"],
  },
  {
    id: "qa-dev-richmond-hill",
    lane: "main",
    title: "Quality Assurance Developer",
    company: "City of Richmond Hill",
    dates: "Jun 2018 – Sep 2018",
    location: "Richmond Hill, ON",
    summary: "Promoted from co-op student to paid intern within a month.",
    bullets: [
      "Recognized for strong organizational skills and initiative",
      "Helped project managers test, document and verify pre-release features across 10 municipal web projects",
    ],
    tags: ["Project Management", "Software Development", "QA"],
  },
  {
    id: "shsm-st-augustine",
    lane: "main",
    title: "SHSM in Information Technology",
    company: "St. Augustine CHS",
    dates: "2016 – 2020",
    location: "Markham, ON",
    summary: "Specialist High Skills Major in Information Technology.",
    bullets: ["Yearbook Club", "Arts and Drama Club", "Tutor for Math and English"],
    tags: ["TODO: skill_a", "TODO: skill_b", "TODO: tool_c"],
  },

  {
    id: "sales-rep-ace-beverage",
    lane: "left",
    title: "Summer Sales Representative",
    company: "Ace Beverage Group",
    dates: "May 2025 – Aug 2025",
    location: "Nanaimo, BC",
    summary: "Led the BC sales team in 4 of 5 main KPIs.",
    bullets: [
      "Hit 132%, 172%, 132%, 136% and 132% of forecasted targets; ranked 1st, 3rd, 1st, 1st and 1st of six territories",
      "Owned the full sales cycle for 60+ retail accounts across Vancouver Island, from cold outreach to closing and account management",
    ],
    tags: ["Sales", "Business Relationship Management"],
  },
  {
    id: "ta-tutor-queens",
    lane: "left",
    title: "Teaching Assistant & Private Tutor",
    company: "Queen's University",
    dates: "Jan 2023 – May 2025",
    location: "Kingston, ON",
    summary: "Taught and tutored computing courses at Queen's.",
    bullets: [
      "CISC 324: Operating Systems using C/Java",
      "2x CISC 251: Data Analytics with Python",
      "2x CISC 101: Introduction to Programming",
    ],
    tags: ["Teaching", "Java", "Python", "C"],
  },
  {
    id: "vc-winner-queens",
    lane: "left",
    title: "Queen's Venture Capital Winner",
    company: "Queen's Startup Summit",
    dates: "2023",
    location: "Kingston, ON",
    summary: "Startup Summit winner.",
    bullets: [
      "How to create a story to pitch",
      "What really matters and the numbers",
      "Investors are humans too",
    ],
    tags: ["Pitching", "Pitch Decks", "Networking"],
  },
  {
    id: "hacker-qhacks",
    lane: "left",
    title: "Hacker",
    company: "QHacks",
    dates: "2021, 2022",
    location: "Kingston, ON",
    summary: "Hacker at QHacks in 2021 and 2022.",
    bullets: ["Hackathon with the housemates"],
    tags: ["Project Management", "Full-Stack"],
  },
  {
    id: "design-team-qmind",
    lane: "left",
    title: "Design Team",
    company: "QMind AI Hub",
    dates: "Dec 2020 - May 2021",
    location: "Kingston, ON",
    summary: "Member of the QMind AI Hub design team.",
    bullets: ["How to create a basic Artifical Intelligence"],
    tags: ["Mathematics", "AI"],
  },
  {
    id: "sports-analyst-qsao",
    lane: "left",
    title: "Sports Analyst",
    company: "QSAO",
    dates: "Dec 2020 - May 2021",
    location: "Kingston, ON",
    summary: "Data Analyst with the Queen's Sports Analyst Organization.",
    bullets: ["Sports paper using true Data Analytics"],
    tags: ["Data Scraping", "Journalism"],
  },

  {
    id: "events-lead-synapsis",
    lane: "right",
    title: "Lead Events Coordinator",
    company: "Synapsis Hackathon",
    dates: "Jan 2025 – Apr 2025",
    location: "Kingston, ON",
    summary: "Supported a biotechnology hackathon in its first year of operation.",
    bullets: [
      "Applied events coordination skills to something more professional",
      "With only basic club funding, figured out venue, guests and prizes to get the biohackathon running",
    ],
    tags: ["Events", "Science and Technology"],
  },
  {
    id: "volunteer-ef-ecuador",
    lane: "right",
    title: "Ecuador Service Volunteer",
    company: "EF Tours",
    dates: "Mar 2019",
    location: "Amazon Jungle, Ecuador",
    summary: "Helped build a new foundation for an elementary school in a rural Amazon community.",
    bullets: [
      "Built new classrooms and a library alongside the local community",
      "Played basketball with the local children",
      "A one-of-a-kind experience that made me more grateful for what I have",
    ],
    tags: ["Service", "Education"],
  },
  {
    id: "line-cook-sansotei",
    lane: "right",
    title: "Line Cook",
    company: "Sansotei Ramen",
    dates: "Aug 2019 – Mar 2020",
    location: "Markham, ON",
    summary: "Line cook in a very small kitchen for a very busy chain ramen restaurant.",
    bullets: [],
    tags: ["Communication", "Stress Management"],
  },
  {
    id: "assistant-kumon",
    lane: "right",
    title: "Assistant",
    company: "Kumon",
    dates: "Nov 2019 – May 2020",
    location: "Markham, ON",
    summary: "Helped with Math and English K-12.",
    bullets: ["Worked with the more challenging kids, since I used to be like that"],
    tags: ["Communication"],
  },
  {
    id: "counsellor-muskoka-woods",
    lane: "right",
    title: "Camp Counsellor",
    company: "Muskoka Woods",
    dates: "Sep 2019",
    location: "Muskoka, ON",
    summary: "Orientation Leader & Camp Counsellor, selected by my high school as a student leader.",
    bullets: [
      "Responsible for the safety of grade 9 students on a 3-day, 2-night trip",
      "Supervised groups of 12 in sleeping cabins and 16 in daytime activities",
      "Led group-bonding activities like tennis, archery and rock-climbing",
    ],
    tags: ["Leadership", "Children"],
  },
  {
    id: "swim-coach-st-augustine",
    lane: "right",
    title: "Swimming Coach",
    company: "St. Augustine",
    dates: "Sep 2019 – Mar 2020",
    location: "TODO: City, ON",
    summary: "Assistant Swimming Coach at St. Augustine Catholic High School.",
    bullets: [
      "TODO: What you built, ran or owned",
      "TODO: A result, ideally with a number",
      "TODO: What it taught you",
    ],
    tags: ["TODO: skill_a", "TODO: skill_b", "TODO: tool_c"],
  },
];

/** What each lane represents, shown as a small label at its top. */
export const LANE_NAMES: Record<Exclude<Lane, "head">, string> = {
  left: "Sales",
  main: "Technical",
  right: "Side Quests",
};

export const jobsIn = (lane: Lane) => JOBS.filter((j) => j.lane === lane);
