import { services as lines } from "@/content/services";

const panels = { web: WebMobile, ai: AIAutomation, security: Cybersecurity, growth: Growth };

export default function Services() {
  return (
    <section id="services" className="expertise" aria-labelledby="services-title">
      <div className="services-pin" data-chapter="web">
        <div className="index-head">
          <h2 id="services-title">Services</h2>
          <div className="service-index" role="tablist" aria-label="Choose a service">
            {lines.map(({ id, name, short, slug }, index) => (
              <button
                key={id}
                type="button"
                id={"pick-" + id}
                role="tab"
                data-slug={slug}
                aria-label={name}
                aria-selected={index === 0}
                aria-controls={"scope-" + id}
                tabIndex={index === 0 ? 0 : -1}
              >
                {short}
              </button>
            ))}
          </div>
        </div>
        {lines.map(({ id }) => {
          const Panel = panels[id];
          return <Panel key={id} />;
        })}
      </div>
    </section>
  );
}

function WebMobile() {
  return (
    <article className="chapter handset" role="tabpanel" id="scope-web" aria-labelledby="pick-web">
      <h3>Web & mobile</h3>
      <button
        type="button"
        data-open="run"
        aria-haspopup="dialog"
        aria-label="Try the interactive mobile prototype"
        className="phone-demo"
      >
        <span className="phone-photo">
          <img
            src="/motion/services/mobile.webp"
            alt="A black phone screen with the golden Devtrel mark."
            width="1254"
            height="1254"
            fetchPriority="low"
            decoding="async"
          />
          <svg aria-hidden="true" viewBox="0 0 1254 1254" fill="none">
            <defs>
              <linearGradient id="phoneGlass" x1="0.34" y1="0" x2=".67" y2="1">
                <stop stopColor="#151515" />
                <stop offset=".22" stopColor="#090909" />
                <stop offset=".63" stopColor="#060606" />
                <stop offset="1" stopColor="#0d0d0d" />
              </linearGradient>
            </defs>
            {/* Follow the bezel and fingers, keeping the camera cutout in the original photograph. */}
            <path
              fill="url(#phoneGlass)"
              fillRule="evenodd"
              d="M385 108 675 72 Q743 62 754 137 L873 952 Q883 1023 812 1030 L515 1060 Q448 1065 439 997 L416 815 Q406 797 403 783 Q419 738 395 704 L384 651 Q402 594 369 563 L323 194 Q314 119 385 108Z M483 105 587 92 C616 89 620 130 593 134 L487 148 C458 151 455 109 483 105Z"
            />
            <g transform="matrix(1.74 -.193 .215 1.77 499 522)">
              <path
                className="phone-mark"
                fill="var(--sun)"
                transform="translate(3 0) skewX(-5)"
                fillRule="evenodd"
                d="M36 0H50V45L36 60H0V31L14 17H36ZM14 31V46H36V31ZM56 0H70V17H95L82 31H70V46H100L86 60H56Z"
              />
            </g>
          </svg>
        </span>
      </button>
      <div className="caption-block">
        <p>
          We build <a href="/services#service-web">websites, portals and iOS and Android apps</a>,
          test them on real devices and handle the store releases.
        </p>
        <button className="primary" data-open="brief" data-service="web">
          Plan a project
        </button>
      </div>
      <button
        type="button"
        data-open="run"
        aria-haspopup="dialog"
        aria-label="Try the mobile app prototype"
        className="circle-demo"
      >
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <path id="ring-text" d="M60 60m-46,0a46,46 0 1,1 92,0a46,46 0 1,1 -92,0" />
          </defs>
          <text>
            <textPath href="#ring-text" textLength="288">
              TRY THE APP · TRY THE APP ·{" "}
            </textPath>
          </text>
        </svg>
        <span></span>
      </button>
    </article>
  );
}

function AIAutomation() {
  return (
    <article
      className="chapter robotics"
      role="tabpanel"
      id="scope-ai"
      aria-labelledby="pick-ai"
      inert
    >
      <img
        className="arm"
        loading="lazy"
        decoding="async"
        src="/motion/services/auto.webp"
        alt="A precision gripper holding a golden sphere"
        width="1254"
        height="1254"
      />
      <div className="ai-line">
        <h3>
          <span>AI</span> automation
        </h3>
        <div className="caption-block">
          <p>
            Turn an inquiry into a customer record and a draft reply. We connect your tools so your
            team can review the message before it goes out.
          </p>
          <button className="primary" data-open="brief" data-service="ai">
            Automate a workflow
          </button>
        </div>
      </div>
      <div className="workflow" aria-label="Example workflow">
        <span>Inquiry</span>
        <i></i>
        <span>CRM entry</span>
        <i></i>
        <span>Draft reply</span>
      </div>
    </article>
  );
}

function Cybersecurity() {
  return (
    <article
      className="chapter safeguard"
      role="tabpanel"
      id="scope-security"
      aria-labelledby="pick-security"
      inert
    >
      <div className="gaze">
        <img
          loading="lazy"
          decoding="async"
          width="1672"
          height="941"
          src="/motion/services/eyes.webp"
          alt="A pair of eyes behind a black mask"
        />
      </div>
      <div className="secure-bottom">
        <h3 aria-label="Cybersecurity and compliance">
          Cybersecurity<span>.</span>
        </h3>
        <p>
          We review who can access customer data, fix the highest risks first and prepare the
          evidence a SOC 2, ISO 27001 or GDPR review asks for.
        </p>
        <button className="primary" data-open="brief" data-service="security">
          Plan a security review
        </button>
      </div>
    </article>
  );
}

function Growth() {
  return (
    <article
      className="chapter optics-room"
      role="tabpanel"
      id="scope-growth"
      aria-labelledby="pick-growth"
      inert
    >
      <h3 aria-label="SEO">
        <span aria-hidden="true">SE</span>
        <img
          loading="lazy"
          decoding="async"
          src="/motion/services/lens.webp"
          className="optic"
          alt=""
          width="1254"
          height="1254"
        />
      </h3>
      <div className="search-baseline">
        <h4>
          SEO & digital
          <br /> growth
        </h4>
        <p>
          We fix technical SEO, plan content around real searches and run social campaigns you can
          trace to sales.
        </p>
        <button className="primary" data-open="brief" data-service="growth">
          Plan your growth
        </button>
      </div>
    </article>
  );
}
