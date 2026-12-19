import Header from "@/components/Header";
import Directory from "@/components/agency/Directory";
import Motion from "@/components/agency/Motion";
import "@/styles/main.css";
import "@/styles/typography.css";
import "@/styles/directory.css";
import "@/styles/agency.css";
export default function NotFound() {
  return (
    <div className="dt-book">
      <Header />
      <main id="content">
        <section className="dt-intro" data-scene="pin">
          <div className="dt-intro-inner">
            <div className="dt-lead">
              <p className="dt-label">404 / Page not found</p>
              <h1>Missing a piece?</h1>
              <p className="dt-copy">
                This address doesn’t lead to a page. Choose a section below or head back to the
                homepage.
              </p>
              <a href="/" className="dt-underline">
                Return home
              </a>
            </div>
            <div className="dt-exhibit">
              <img src="/story/faq/piece.webp" alt="" />
            </div>
          </div>
        </section>
      </main>
      <Directory />
      <Motion />
    </div>
  );
}
