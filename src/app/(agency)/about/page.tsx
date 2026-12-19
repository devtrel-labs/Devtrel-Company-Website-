import { meta, Book, Poster, Panel, Notes, Questions } from "@/components/agency/Book";
import Art from "@/components/agency/Art";
import { pillars } from "@/content/services";
import { team } from "@/content/team";
import "./about.css";

export const metadata = meta(
  "About",
  "DevTrel Technologies is a software studio that builds, protects and grows digital products. Read our mission, our brand promise and how we work.",
);

export default function About() {
  return (
    <Book active="About" invite="Let’s talk about your project.">
      <Poster
        title="About"
        asset="/agency/drafting.webp"
        kind="about"
        line="A software studio that builds, protects and grows."
        label="Our mission"
      />
      <Panel
        id="story"
        label="Our mission"
        title="Software your team can run, trust and grow with."
        copy="Devtrel exists to give growing businesses the kind of engineering larger companies take for granted: products that work on day one, stay secure as they change and bring in the customers they were built for. We keep the scope small enough to test, put every commitment in writing and hand over everything we build."
        link="/services"
        action="Explore our services"
      >
        <img
          src="/motion/detail.webp"
          alt="Illustration of a design sketch in progress"
          loading="lazy"
        />
      </Panel>
      <Notes
        id="promise"
        label="Our brand promise"
        title="Build. Protect. Grow."
        items={pillars.map((p) => ({ name: p.name, description: p.promise }))}
      >
        <p className="dt-copy">
          Three commitments that shape every engagement, whichever service you start with.
        </p>
        <a className="dt-underline ab-more" href="/services">
          See the four service lines
        </a>
      </Notes>
      <Panel
        tone="dt-sun dt-reverse"
        label="How we work"
        title="Small enough to try."
        copy="We start with one task your team finds difficult and agree on the fee, the files you’ll receive and the review date. You test the result with the people who do the work before deciding whether to build more."
        link="/services#engagement"
        action="See engagement models"
      >
        <Art name="about" />
      </Panel>
      <Notes
        label="Principles"
        title="What you can expect."
        theme="dt-night"
        items={[
          {
            name: "Plain commitments",
            description:
              "Every proposal names the deliverable, the cost, what’s excluded and how you’ll check it. If something changes, we agree on it in writing before the work continues.",
          },
          {
            name: "Security from the first sprint",
            description:
              "Access rules, secrets and data handling are part of the design, not a review at the end. We test the boundaries that matter before launch.",
          },
          {
            name: "You own what we build",
            description:
              "Source code, accounts, designs and documentation are yours. We set them up in your name so you can change partners without starting over.",
          },
        ]}
      />
      {team.length > 0 && (
        <section className="ab-team" id="team" aria-labelledby="team-title">
          <div className="ab-team-head" data-scene="reveal">
            <p className="dt-label">The team</p>
            <h2 id="team-title">The people you’ll work with.</h2>
          </div>
          <ul>
            {team.map((m) => (
              <li key={m.name} data-scene="reveal">
                {m.photo && <img src={m.photo} alt="" width="480" height="480" loading="lazy" />}
                <h3>{m.name}</h3>
                <p className="ab-role">{m.role}</p>
                <p className="dt-copy">{m.bio}</p>
                {m.links.length > 0 && (
                  <p className="ab-links">
                    {m.links.map(([label, url]) => (
                      <a key={url} href={url} rel="noopener" target="_blank">
                        {label}
                        <span className="sr-only"> profile of {m.name} (opens in a new tab)</span>
                      </a>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      <Questions
        title="Before you decide"
        items={[
          {
            q: "Has Devtrel delivered client work yet?",
            a: "We’re a new studio running our first pilot projects. Our team brings experience from earlier roles. Ask us what each person contributed and how it relates to your needs.",
          },
          {
            q: "What can we check before committing?",
            a: "Ask us to put the first deliverable, its cost, what’s excluded and how you’ll check it in writing. You can also ask who will review the work with you and which files and accounts you’ll control afterward.",
          },
          {
            q: "Where can we see examples?",
            a: "Our solution blueprints show how we would approach common problems. We’ll replace them with pilot case studies as those projects wrap up.",
          },
        ]}
      />
    </Book>
  );
}
