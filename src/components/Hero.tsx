const products = [
  {
    id: "start",
    label: "Websites",
    art: "web",
    copy: "We build websites where customers can check availability, choose a time and book without calling your team.",
  },
  {
    id: "workflows",
    label: "Automation",
    art: "automation",
    copy: "We connect your booking form, calendar and customer records. One booking updates all three and sends a confirmation.",
  },
  {
    id: "products",
    label: "Apps",
    art: "app",
    copy: "We build mobile apps that put the day’s schedule in your team’s hands, with job details and updates that work offline.",
  },
];

function ProductModel() {
  return (
    <div className="product-model" aria-hidden="true">
      {["base", "chip"].map((name) => (
        <img
          key={name}
          className={"product-" + name}
          src={"/agency/route/" + name + ".webp"}
          alt=""
          width="1460"
          height="1460"
          draggable={false}
        />
      ))}
      {products.map(({ art }) => (
        <img
          key={art}
          className="product-deck"
          src={"/agency/route/" + art + ".webp"}
          alt=""
          width="1460"
          height="1460"
          draggable={false}
        />
      ))}
    </div>
  );
}

export default function Hero() {
  return (
    <section className="sequence" aria-label="Devtrel software development">
      <div className="frame">
        <div className="opening">
          <h1>
            <img
              src="/motion/word.svg"
              alt="Devtrel"
              width={3015}
              height={711}
              fetchPriority="high"
            />
          </h1>
          <div className="lede">
            <p>
              Development <br />
              without limits
            </p>
          </div>
          <div className="home-purpose">
            <p>
              We build websites, apps and AI automation, protect them and help them grow.
            </p>
            <a className="under" href="#pillars">
              Build, protect, grow
            </a>
          </div>
          <div className="bottom">
            <a className="scroll-marker" href="#start">
              <i aria-hidden="true" />
              Scroll to explore
            </a>
            <button type="button" className="sound" aria-pressed="false">
              <span className="meter" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className="sound-state">Sound off</span>
            </button>
          </div>
        </div>
        <div className="syntax" aria-hidden="true">
          {["left", "right"].map((side, i) => (
            <div className={"gate " + side} key={side}>
              <div className="gate-art">
                <img
                  className="bracket"
                  src={"/agency/code/" + i * 2 + ".webp"}
                  width="1960"
                  height="1176"
                  alt=""
                  draggable={false}
                  fetchPriority="high"
                />
                <img
                  src={"/agency/code/" + side + ".webp"}
                  alt=""
                  width="2560"
                  height="1536"
                  draggable={false}
                  fetchPriority="high"
                />
              </div>
            </div>
          ))}
        </div>
        <div className="home-pitch">
          <h2>
            What we <span>build.</span>
          </h2>
          <ProductModel />
          <div className="pitch-inner">
            <nav aria-label="Software we build">
              {products.map(({ id, label }, i) => (
                <a key={id} href={"#" + id}>
                  <small>0{i + 1}</small>
                  {label}
                </a>
              ))}
            </nav>
            <div className="product-script">
              {products.map(({ id, label, copy }) => (
                <p key={id}>
                  <strong>{label}. </strong>
                  {copy}
                </p>
              ))}
            </div>
            <a className="under" href="#pillars">
              See what we do
            </a>
          </div>
        </div>
      </div>
      {products.map(({ id }) => (
        <div key={id} className="product-stop" id={id} aria-hidden="true" />
      ))}
    </section>
  );
}
