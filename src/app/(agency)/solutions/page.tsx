import { meta, Book, Intro } from "@/components/agency/Book";
import Art from "@/components/agency/Art";
import { services } from "@/content/services";
import { solutions } from "@/content/solutions";
import "./solutions.css";

export const metadata = meta(
  "Solutions",
  "Solution blueprints from Devtrel: common business problems, the system we would build for each and the outcome you could measure.",
);

const serviceName = Object.fromEntries(services.map((s) => [s.id, s.short]));

export default function Solutions() {
  return (
    <Book active="Solutions" invite="Have a problem like these?">
      <Intro
        label="Solutions"
        title="Problem. System. Outcome."
        copy="Each blueprint starts with a problem we often hear about, shows the system we would build and names the result you could measure. Bring yours to a consultation and we’ll sketch one for your team."
        href="#blueprints"
        cta="Browse the blueprints"
      >
        <Art name="work" />
      </Intro>

      <section className="sol-index" id="blueprints" aria-labelledby="sol-index-title">
        <div className="sol-index-head">
          <p className="dt-label">{solutions.length} blueprints</p>
          <h2 id="sol-index-title">Start from a problem you recognize.</h2>
        </div>
        <ol>
          {solutions.map((s) => (
            <li key={s.id}>
              <a href={"#" + s.id}>
                <span>{s.sector}</span>
                <strong>{s.title}</strong>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {solutions.map((s, i) => (
        <article
          key={s.id}
          id={s.id}
          className={"sol-item" + (i % 2 ? " dt-sun" : "")}
          aria-labelledby={s.id + "-title"}
        >
          <header className="sol-head" data-scene="reveal">
            <div>
              <p className="sol-kicker">
                <span className="sol-badge">
                  {s.kind === "case-study" ? "Pilot case study" : "Blueprint"}
                </span>
                {s.sector}
              </p>
              <h2 id={s.id + "-title"}>{s.title}</h2>
              <ul className="sol-tags" aria-label="Services involved">
                {s.services.map((id) => (
                  <li key={id}>
                    <a href={"/services#service-" + id}>{serviceName[id]}</a>
                  </li>
                ))}
              </ul>
            </div>
            <img src={s.image} alt="" loading="lazy" draggable="false" />
          </header>
          <div className="sol-flow">
            <section data-scene="reveal">
              <h3>
                <span>01</span> Problem
              </h3>
              <p className="dt-copy">{s.problem}</p>
            </section>
            <section data-scene="reveal">
              <h3>
                <span>02</span> System
              </h3>
              <ul>
                {s.system.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
            <section data-scene="reveal">
              <h3>
                <span>03</span> Outcome
              </h3>
              <ul>
                {s.outcome.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          </div>
          <p className="sol-measure">
            <span>What we’d measure</span>
            {s.measure.join(" · ")}
          </p>
        </article>
      ))}

      <section className="sol-note" data-scene="reveal">
        <p className="dt-label">About these blueprints</p>
        <p>
          These are illustrative designs, not client results. As our pilot projects wrap up, we’ll
          replace them with case studies that show what was built and what changed.
        </p>
        <a className="dt-underline" href="/services#engagement">
          See how engagements work
        </a>
      </section>
    </Book>
  );
}
