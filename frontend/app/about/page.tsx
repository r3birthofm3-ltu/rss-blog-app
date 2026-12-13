import Link from "next/link";
import type { Metadata } from "next";
import { IBM_Plex_Mono } from "next/font/google";

const ipm = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "About | RSS Blog App",
  description:
    "A full-stack RSS server and reader: how it works, what it is built with, and who made it.",
};

const features = [
  {
    title: "Your feeds in one place",
    text: "Add RSS sources and read their latest posts together, laid out so you can scan headlines, sources and dates quickly.",
  },
  {
    title: "Accounts and roles",
    text: "Sign in with your own account. Regular users and administrators get different permissions, and sessions are kept in a secure cookie.",
  },
  {
    title: "Feed health tracking",
    text: "Every feed is marked up, down or unknown, with the time of its last check and the last error, so broken sources are easy to spot.",
  },
  {
    title: "Usage monitoring",
    text: "Built-in health and request-count endpoints show whether the service is running and how many requests it has served.",
  },
  {
    title: "Light and dark themes",
    text: "Choose the theme that suits you. Your choice is remembered between visits.",
  },
  {
    title: "Runs anywhere with Docker",
    text: "The frontend and API ship as containers, so the whole app starts with a single command on a laptop or a server.",
  },
];

const steps = [
  {
    title: "Source",
    text: "Feeds are registered by URL: course blogs, announcements, research or news.",
  },
  {
    title: "Ingest",
    text: "The API fetches each feed, parses the XML and records whether the source is healthy.",
  },
  {
    title: "Organise",
    text: "Entries are stored with their author, date, summary, image and link, ready to be grouped by source or topic.",
  },
  {
    title: "Display",
    text: "The frontend presents the content for quick scanning, for example as updates inside a learning-management module.",
  },
];

const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "Bootstrap",
  "Prisma",
  "SQLite",
  "JWT authentication",
  "rss-parser",
  "Docker Compose",
];

export default function AboutPage() {
  return (
    // Extra bottom margin keeps the last section clear of the fixed footer
    <div className={`container py-5 mb-5 ${ipm.className}`}>
      <div className="row">
        <div className="col-lg-9 col-xl-8 mx-auto">
          <header className="mb-5">
            <h1 className="display-6 fw-semibold">About the App</h1>
            <p className="lead mt-3">
              This App is a full-stack RSS server and reader. It collects
              posts from the feeds you choose, keeps track of which sources
              are healthy, and presents everything in one fast, readable
              place.
            </p>
          </header>

          <section className="mb-5" aria-labelledby="features-heading">
            <h2 id="features-heading" className="h4 mb-3">
              What it does
            </h2>
            <div className="row row-cols-1 row-cols-md-2 g-3">
              {features.map((f) => (
                <div className="col" key={f.title}>
                  <div className="h-100 border rounded p-3">
                    <h3 className="h6 fw-semibold mb-2">{f.title}</h3>
                    <p className="mb-0 small opacity-75">{f.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-5" aria-labelledby="how-heading">
            <h2 id="how-heading" className="h4 mb-3">
              How it works
            </h2>
            <ol className="list-group list-group-numbered">
              {steps.map((s) => (
                <li className="list-group-item" key={s.title}>
                  <span className="fw-semibold">{s.title}.</span>{" "}
                  <span className="opacity-75">{s.text}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-5" aria-labelledby="stack-heading">
            <h2 id="stack-heading" className="h4 mb-3">
              Built with
            </h2>
            <ul className="list-unstyled d-flex flex-wrap gap-2 mb-0">
              {stack.map((tech) => (
                <li key={tech} className="border rounded-pill px-3 py-1 small">
                  {tech}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="author-heading">
            <h2 id="author-heading" className="h4 mb-3">
              About the author
            </h2>
            <p>
              Designed and built by Ahmed Saad as an end-to-end exercise in
              full-stack development: database design, a documented API,
              authentication, containerised deployment and an accessible
              interface.
            </p>
            <p className="mb-0">
              The source code is available on{" "}
              <a
                href="https://github.com/r3birthofm3-ltu/rss-blog-app"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
