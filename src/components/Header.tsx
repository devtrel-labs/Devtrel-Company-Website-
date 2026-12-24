import { directory, mainNav } from "@/components/agency/links";

export default function Header({
  active = "",
  home = false,
  service = false,
}: {
  active?: string;
  home?: boolean;
  service?: boolean;
}) {
  return (
    <>
      <span id="site-start" aria-hidden="true" />
      <a className="skip" href={home ? "#services" : service ? "#offerings" : "#content"}>
        Skip to {home || service ? "services" : "content"}
      </a>
      <header className={"mast dt-mast" + (service ? " svc-nav" : "")} id="mast">
        <a className="sig" href={home ? "#top" : "/"} aria-label="Devtrel home" />
        <nav id="mainnav" aria-label="Main">
          {mainNav.map((label) => {
            const isHome = label === "Home";
            const current = isHome ? home : label === active;
            return (
              <a
                key={label}
                href={isHome ? (home ? "#top" : "/") : "/" + label.toLowerCase()}
                aria-current={current ? "page" : undefined}
              >
                {label}
              </a>
            );
          })}
        </nav>
        <div className="head-actions">
          <a
            href={active === "Book a meeting" ? "#booking" : "/book-a-meeting"}
            className="primary"
            aria-current={active === "Book a meeting" ? "page" : undefined}
          >
            Book a meeting
          </a>
          <button
            className="burger"
            type="button"
            aria-label="Menu"
            aria-controls="allnav"
            aria-expanded="false"
          >
            <i />
            <i />
          </button>
        </div>
        <div className="dt-menu" id="allnav">
          {directory.map(([name, list]) => (
            <div key={name}>
              <p>{name}</p>
              {list.map(([label, link]) => (
                <a href={link} key={link}>
                  {label}
                </a>
              ))}
            </div>
          ))}
        </div>
      </header>
    </>
  );
}
