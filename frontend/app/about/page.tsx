import Link from "next/link";
import { IBM_Plex_Mono } from "next/font/google";

const ipm = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export default function AboutPage() {
  return (
    <div className={ipm.className}>
      <h2 className="mb-3">About</h2>

      <p className="fs-5 lh-lg">
        This project is an evolving frontend designed to integrate with an RSS
        Server that supplies learning‑related content into an LMS environment.
        The goal is to provide a fast, clean, and modern interface for scanning
        posts, announcements, assignments, and other learning materials without
        needing to open the full LMS.
      </p>

      <p className="fs-5 lh-lg">
        As development continues, the system will support richer feed previews,
        improved navigation, and seamless interaction with backend services.
        Ultimately, this interface aims to help learners, educators, and
        administrators stay updated with the latest content delivered through
        RSS feeds.
      </p>

      {/* CHANGED: Swapped <p> out for <div> to allow nested <div> blocks safely */}
      <div className="fs-5 lh-lg">
        <p>
          To navigate the application you can start by looking at the posts
          <Link href="/"> here</Link>. Furthermore, you can create you own posts
          by clicking<Link href="/feeds/NewPost"> here</Link>. This can be
          accessed via the hamburger icon on the top right.
        </p>

        <div className="border p-5 rounded mb-3">
          <img
            src="/images/hamb_newpost.png"
            alt="New Post"
            className="img-fluid"
          />
        </div>

        <p>
          Also, on the navigation bar you can toggle between light and dark
          mode. This menu is also accessible from the navigation bar under{" "}
          <span className="fw-bold">Settings</span>
        </p>

        <div className="border p-5 rounded mb-3">
          <img
            src="/images/theme_selector.png"
            alt="Theme selector"
            className="img-fluid"
            style={{ maxWidth: "300px" }}
          />
        </div>

        <p>
          Your site preferences will be saved via cookies. When creating posts a
          dialog like this will appear:
        </p>

        <div className="border p-5 rounded mb-3">
          <img
            src="/images/create_post.png"
            alt="Create Post"
            className="img-fluid"
            style={{ maxWidth: "1000px" }}
          />
        </div>

        <p>When composing a post a drop down for image selection appears.</p>

        <div className="border p-5 rounded mb-3">
          <img
            src="/images/edit_post.png"
            alt="Create Post"
            className="img-fluid"
            style={{ maxWidth: "1000px" }}
          />
        </div>

        <p>
          The selected image appears as a tile for your post. When done you can
          simply click <button className="btn btn-primary">Add Data</button> and
          a post will be created.
        </p>

        <div className="border p-5 rounded mb-3">
          <img
            src="/images/posted.png"
            alt="Create Post"
            className="img-fluid"
            style={{ maxWidth: "300px" }}
          />
        </div>

        <p>
          You can click <button className="btn btn-primary">Read more</button>{" "}
          to read the full post or use the{" "}
          <button className="btn btn-danger ms-2">Delete</button> button to
          remove.
        </p>
      </div>

      <p className="fs-5 lh-lg mt-3">
        Your comments and suggestions are welcome. Please let us know via{" "}
        <Link
          href="mailto:22468749@students.latrobe.edu.au"
          className="fw-bold">
          email
        </Link>
        . Happy surfing.
      </p>
    </div>
  );
}
