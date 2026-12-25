/** Identity, navigation and labels used across the site. Change facts here, not in pages. */

export const site = {
  name: "Kirill Shevchenko",
  practice: "GitByte",
  title: "PHP Backend Engineer",
  tagline: "PHP backend engineer for applications already in use",
  location: "Podgorica, Montenegro",
  email: "hello.gitbyte@gmail.com",
  github: "https://github.com/Vimpil",
  linkedin: "https://www.linkedin.com/in/lifetrue",
  upwork: "https://www.upwork.com/agencies/1942512521968274328/",
  web3formsKey: "03e1d391-8c07-4f26-a31c-d0ac631fe7ad",
} as const;

export const nav = [
  { href: "/legacy-php/", label: "Old PHP apps" },
  { href: "/integrations/", label: "Integrations" },
  { href: "/databases/", label: "Databases" },
  { href: "/work/", label: "Work" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
] as const;

/** Pages that the footer lists in addition to the menu. */
export const more = [
  { href: "/writing/", label: "Writing" },
  { href: "/workshop/", label: "Workshop" },
] as const;

/** How well each skill is known. Keep the levels honest: they appear on the home page. */
export const skills = [
  { level: "Everyday work", items: "PHP, Symfony, MySQL, MariaDB, API integration, sign-in and sessions, PHPUnit, older code" },
  { level: "Used on real projects", items: "Docker, Linux, Nginx, JavaScript, TypeScript, Angular, React, Python, Rust" },
  { level: "For smaller, well-defined tasks", items: "Laravel, WordPress, Three.js" },
] as const;

/** Every project carries exactly one of these labels. */
export const kinds = {
  demo: {
    label: "Demonstration",
    heading: "Demonstrations",
    note: "Invented problems, built to show a method. An AI tool wrote most of the code under my direction.",
  },
  "open-source": {
    label: "Personal, open source",
    heading: "Personal projects",
    note: "Built on my own time. The code is public, so you can check every statement.",
  },
  assignment: {
    label: "Technical assignment",
    heading: "Technical assignments",
    note: "Written to someone else's specification during hiring. They were never in production.",
  },
  commercial: {
    label: "Commercial",
    heading: "Commercial work",
    note: "Paid work for a client.",
  },
} as const;

export type Kind = keyof typeof kinds;
