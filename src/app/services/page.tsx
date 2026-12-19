import Header from "@/components/Header";
import Directory from "@/components/agency/Directory";
import type { Metadata } from "next";
import ProjectDialogs from "@/components/dialogs/ProjectDialogs";
import { engagements } from "@/content/services";
import ScopeGuide from "./ScopeGuide";
import "./scope.css";
import ScrollStory from "./ScrollStory";
import Offerings from "./Offerings";
import "@/styles/main.css";
import "@/styles/typography.css";
import "@/styles/dialogs.css";
import "./services-story.css";
import "./details.css";
import "@/styles/directory.css";

const title = "Services — Devtrel";
const description =
  "Web and mobile development, AI automation, cybersecurity and compliance, and SEO and digital growth. See the tech stack, sample deliverables and ways to work with us.";
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: "Devtrel", type: "website" },
};

export default function ServicesPage() {
  return (
    <div className="svc" id="start">
      <Header active="Services" service />
      <main>
        <section className="svc-hero" aria-label="Our services">
          <div className="svc-stage">
            <div className="svc-opening">
              <h1>Services</h1>
              <p className="svc-promise">
                Software built <br />
                around the way
                <br />
                you work.
              </p>
              <a className="svc-browse" href="#offerings">
                Four service lines
              </a>
              <a href="#inside" className="svc-guide">
                <i aria-hidden="true" />
                Scroll to explore
              </a>
            </div>
            <div className="svc-explain">
              <h2>
                Behind <br />
                one tap.
              </h2>
              <p>
                A customer submits a request. Your team needs the details in the right place, with
                the right permissions. We connect those steps.
              </p>
            </div>
            <div className="svc-float">
              <a
                className="svc-key"
                href="#inside"
                aria-label="See what happens after a tap"
                draggable="false"
              >
                <span className="svc-glide">
                  {["socket", "coil", "switch", "cap"].map((part) => (
                    <img
                      src={"/motion/key/" + part + ".webp"}
                      className={"svc-part svc-" + part}
                      key={part}
                      width="1460"
                      height="1460"
                      alt=""
                      fetchPriority={part === "cap" ? "high" : "auto"}
                      draggable="false"
                    />
                  ))}
                </span>
              </a>
            </div>
            <div className="svc-lines">
              <p>
                <b>Web & mobile</b>
                <span>Collect a request</span>
              </p>
              <p>
                <b>AI automation</b>
                <span>Draft the reply</span>
              </p>
              <p>
                <b>Security</b>
                <span>Limit access by role</span>
              </p>
              <p>
                <b>Growth</b>
                <span>Trace it to a sale</span>
              </p>
            </div>
          </div>
          <div id="inside" aria-hidden="true" />
        </section>
        <section className="svc-scope" id="scope" aria-labelledby="svc-scope-title">
          <div className="svc-scope-text">
            <p className="svc-kicker">Planning guide</p>
            <h2 id="svc-scope-title">
              Where to <br />
              <em>start.</em>
            </h2>
            <p>
              Choose a goal to see what to bring to a first conversation and which decision we can
              make together.
            </p>
            <a className="svc-under" href="#engagement">
              See engagement models
            </a>
          </div>
          <div className="svc-scope-window">
            <ScopeGuide />
          </div>
        </section>
        <Offerings />
        <section className="svc-engage" id="engagement" aria-labelledby="svc-engage-title">
          <div className="svc-engage-head">
            <div>
              <p className="svc-kicker">Engagement models</p>
              <h2 id="svc-engage-title">
                Ways to <br />
                <em>work together.</em>
              </h2>
            </div>
            <p>
              Start small and decide with evidence. Every engagement begins with a written scope,
              price and list of exclusions, and you own the code, designs and accounts.
            </p>
          </div>
          <ul className="svc-models">
            {engagements.map(({ name, fit, description, includes }, i) => (
              <li key={name} className="svc-model">
                <small>0{i + 1}</small>
                <h3>{name}</h3>
                <p className="svc-fit">
                  <b>Best for</b>
                  {fit}
                </p>
                <p>{description}</p>
                <ul aria-label={"Included in " + name.toLowerCase()}>
                  {includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <div className="svc-engage-note">
            <p>Not sure which fits? We’ll suggest one on the consultation call.</p>
            <a className="primary" href="/contact#book">
              Book a consultation
            </a>
          </div>
        </section>
      </main>
      <footer className="svc-end">
        <div className="svc-signoff">
          <h2>
            What should
            <br />
            we <span>build?</span>
          </h2>
          <div className="svc-act">
            <a className="primary" href="/contact#book">
              Book a consultation
            </a>
            <a className="svc-under" href="/solutions">
              See solution blueprints
            </a>
          </div>
        </div>
      </footer>
      <Directory />
      <ProjectDialogs />
      <ScrollStory />
    </div>
  );
}
