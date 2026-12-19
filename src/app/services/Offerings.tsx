import { pillars, services } from "@/content/services";
import ServiceLab from "@/components/agency/ServiceLab";
import { serviceArt } from "./ServiceArt";
import "./art.css";

export default function Offerings() {
  return (
    <section className="svc-catalog" id="offerings" aria-label="Our four service lines">
      <nav className="svc-index" aria-label="Jump to a service">
        {services.map(({ id, short, name }) => (
          <a key={id} href={"#service-" + id} aria-label={name}>
            {short}
          </a>
        ))}
      </nav>
      {services.map((s) => {
        const pillar = pillars.find((p) => p.id === s.pillar)!;
        return (
          <div key={s.id} className="svc-line">
            <article id={"service-" + s.id} className="svc-item">
              <div className="svc-sheet">
                <div className="svc-art">{serviceArt[s.id]}</div>
                <div className="svc-description">
                  <p className="svc-pillar">
                    <span>{pillar.name}</span>
                  </p>
                  <h2>{s.name}</h2>
                  <p>{s.summary}</p>
                  <div className="svc-act">
                    <button className="primary" type="button" data-open="brief" data-service={s.id}>
                      {s.cta}
                    </button>
                    <a className="svc-under" href={"#details-" + s.id}>
                      Stack and deliverables
                    </a>
                  </div>
                </div>
              </div>
            </article>
            <section
              className="svc-detail"
              id={"details-" + s.id}
              aria-label={s.name + " details"}
            >
              <div className="svc-facts">
                <div>
                  <h3>What’s included</h3>
                  <ul className="svc-list">
                    {s.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3>Tech stack</h3>
                  <dl className="svc-stack">
                    {s.stack.map(([group, tools]) => (
                      <div key={group}>
                        <dt>{group}</dt>
                        <dd>
                          {tools.map((tool) => (
                            <span key={tool}>{tool}</span>
                          ))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div>
                  <h3>Sample deliverables</h3>
                  <ol className="svc-deliver">
                    {s.deliverables.map(({ name, description }) => (
                      <li key={name}>
                        <b>{name}</b>
                        <span>{description}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
              <div className="svc-sample">
                <div className="svc-sample-text">
                  <p className="svc-kicker">Try a sample</p>
                  <h3>{s.labTitle}</h3>
                  <p>{s.labIntro}</p>
                  <small>Illustration with sample data. Nothing you do here is sent.</small>
                </div>
                <ServiceLab id={s.lab} />
              </div>
            </section>
          </div>
        );
      })}
    </section>
  );
}
