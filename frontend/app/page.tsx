"use client";

import Link from "next/link";
import { useAuth } from "./context/AuthContext";
import Image from "next/image";

export default function HomePage() {
  const { user } = useAuth();

  const sections = [
    {
      title: "RSS Feeds",
      description: "Quick scan of feeds from HackerNews, TechCrunch, and more.",
      href: "/rssfeed",
      icon: (
        <Image
          src="https://upload.wikimedia.org/wikipedia/commons/4/43/Feed-icon.svg"
          alt="rss_feed"
          width={27}
          height={27}
        />
      ),
    },
    {
      title: "Wikipedia",
      description: "Search and browse Wikipedia articles.",
      href: "/wikiapi",
      icon: (
        <Image
          src="https://upload.wikimedia.org/wikipedia/en/8/80/Wikipedia-logo-v2.svg"
          alt="Wikipedia"
          width={27}
          height={27}
        />
      ),
    },
    {
      title: "Blogs",
      description: "Read posts written by the community.",
      href: "/feeds",
      icon: "✍️",
    },

    user
      ? {
          title: "Write a Post",
          description: "Share something with the community.",
          href: "/feeds/NewPost",
          icon: "📝",
        }
      : {
          title: "Write a Post",
          description: "Log in to share something with the community.",
          href: "/login",
          icon: "🔒",
        },
  ];

  return (
    <div className="feed-container search-theme">
      <header className="container py-4">
        <div className="d-flex justify-content-between align-items-center">
          <h2 className="mb-0">Welcome to My First NodeJS App</h2>
          <p className="text-secondary mt-2 mb-0">
            Your feed hub — RSS, Wikipedia, and community posts in one place.
          </p>
        </div>
      </header>

      <div className="container">
        <div className="row g-4">
          {sections.map((section) => (
            <div key={section.href} className="col-md-6 col-lg-3">
              <Link href={section.href} className="text-decoration-none">
                <div className="card h-100 shadow-sm hover-shadow">
                  <div className="card-body text-center">
                    <div style={{ fontSize: "2rem" }}>{section.icon}</div>
                    <h5 className="card-title mt-2">{section.title}</h5>
                    <p className="card-text text-muted small">
                      {section.description}
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
