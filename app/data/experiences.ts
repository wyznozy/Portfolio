export type TimelineItemProps = {
  title: string;
  company: string;
  date: string;
  description: string;
  bullets: string[];
  tags: string[];
  active?: boolean;
  glowDot?: boolean;
  breathing?: boolean;
  index?: number;
};

export const experiences: TimelineItemProps[] = [
  {
    title: "Software Engineer",
    company: "Aptaero (formerly Airline Choice)",
    date: "2023 — PRESENT",
    description: "Focus on soft skills, system design and security.",
    bullets: [
      "Architected and implemented the backend APIs and business logic for Digital Boarding Pass distribution via Google Wallet and Apple Wallet, handling end-to-end pass generation and updates for 20,000+ passes per month.",
      "Led the migration of the company's core mobile app from Xamarin to .NET MAUI, moving existing customers over with minimal disruption, then delivered customer-requested features and adopted modern .NET capabilities to improve performance and maintainability.",
      "Developed and deployed multiple cloud-based facial recognition applications for iOS and Android for DFW Airport, hosting recognition processing on AWS to meet the airport's security requirements.",
      "Built Azure DevOps CI/CD pipelines to build, sign, and deploy multiple .NET MAUI applications to customer MDM platforms and directly to the Apple App Store and Google Play.",
      "Developed custom Claude AI skills adopted across the development team, covering documentation, code review, pull request workflows, and .NET best practices.",
      "Integrated Swagger/OpenAPI into legacy .NET APIs and auto-generated clients, speeding up integration across applications.",
    ],
    tags: ["MAUI", "ASP.NET", "Azure DevOps", "AWS", "Claude Code", "VMware", "Postman"],
    active: true,
    breathing: true,
  },
  {
    title: "Junior Software Developer",
    company: "Airline Choice",
    glowDot: true,
    date: "2022 — 2023",
    description: "Given the opportunity to focus on technical skills and fundamentals.",
    bullets: [
      "Developed and SITA-certified an application that transmits printer/scanner data to Airline Choice's Departure Control System via Citrix.",
      "Built a Report Generator application that automatically emails scheduled SQL-driven reports to customers, eliminating manual reporting.",
      "Migrated a legacy VB.NET project to modern .NET for long-term maintainability.",
      "Helped move the team from Team Foundation Server (TFS) to Azure DevOps, streamlining version control and CI/CD workflows.",
    ],
    tags: ["Winforms", "C#", "SQL", "Xamarin", "Cron"],
  },
];
