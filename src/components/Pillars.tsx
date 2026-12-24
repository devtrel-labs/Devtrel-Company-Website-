import { pillars, services } from "@/content/services";

export default function Pillars() {
  return (
    <section className="pillars" id="pillars" aria-labelledby="pillars-title">
      <div className="pillars-head">
        <h2 id="pillars-title" className="eyebrow">What we do</h2>
        <p>
          Ship it, secure it, grow it<span>.</span>
        </p>
      </div>
      <div className="pillars-grid">
        {pillars.map(({ id, name, promise, image, alt }, i) => (
          <article key={id} className="pillar" id={"pillar-" + id}>
            <figure>
              <img src={image} alt={alt} width={1254} height={1254} loading="lazy" decoding="async" />
            </figure>
            <small>0{i + 1}</small>
            <h3>{name}</h3>
            <p>{promise}</p>
            <ul>
              {services
                .filter((s) => s.pillar === id)
                .map((s) => (
                  <li key={s.id}>
                    <a href={"/services#service-" + s.id}>
                      {s.name}
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M4 12h16m-7-7 7 7-7 7" />
                      </svg>
                    </a>
                  </li>
                ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
