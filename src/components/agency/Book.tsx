import type { ReactNode } from "react";
import type { Metadata } from "next";
import Header from "@/components/Header";
import { bookingHref, bookingPath } from "@/content/booking";
import Directory from "./Directory";
import Motion from "./Motion";

export function meta(heading: string, description: string): Metadata {
  const title = heading + " — Devtrel";
  return {
    title,
    description,
    openGraph: { type: "website", title, description, siteName: "Devtrel" },
  };
}
export function Book({
  active,
  children,
  service,
  invite = "What are you building?",
  action = "Book a meeting",
  href = bookingPath,
}: {
  active: string;
  children: ReactNode;
  service?: string;
  invite?: string;
  action?: string;
  href?: string;
}) {
  return (
    <div className="dt-book" id="page-top">
      <Header active={active} />
      <main id="content">
        {children}
        {active !== "Contact" && (
          <section data-scene="reveal" className="dt-end">
            <h2>{invite}</h2>
            <a className="primary" href={service ? bookingHref({ service }) : href}>
              {action}
            </a>
          </section>
        )}
      </main>
      <Directory />
      <Motion />
    </div>
  );
}

export function Poster({
  title,
  line,
  asset,
  kind,
  link = "#story",
  label = "Scroll to explore",
}: {
  title: string;
  line: string;
  asset: string;
  kind: string;
  link?: string;
  label?: string;
}) {
  return (
    <section className={"dt-poster dt-" + kind} data-scene="pin">
      <div>
        <h1>{title}</h1>
        <img src={asset} alt="" width="1200" height="1200" fetchPriority="high" draggable="false" />
        <p>{line}</p>
        <a className="dt-underline" href={link}>
          {label}
        </a>
      </div>
    </section>
  );
}

export function Intro({
  label,
  title,
  copy,
  children,
  tone = "",
  href = "#story",
  cta = "Explore",
  secondary,
}: {
  label: string;
  title: string;
  copy: string;
  children?: ReactNode;
  tone?: string;
  href?: string;
  cta?: string;
  /** With a second action, the first becomes a primary button. */
  secondary?: { href: string; label: string };
}) {
  return (
    <section data-scene="pin" className={"dt-intro " + tone}>
      <div className="dt-intro-inner">
        <div className="dt-lead">
          <p className="dt-label">{label}</p>
          <h1>{title}</h1>
          <p className="dt-copy">{copy}</p>
          {secondary ? (
            <div className="dt-intro-actions">
              <a className="primary" href={href}>
                {cta}
              </a>
              <a className="dt-underline" href={secondary.href}>
                {secondary.label}
              </a>
            </div>
          ) : (
            <a className="dt-underline" href={href}>
              {cta}
            </a>
          )}
        </div>
        <div className="dt-exhibit">{children}</div>
      </div>
    </section>
  );
}

export function Notes({
  label,
  title,
  items,
  children,
  theme = "",
  id,
}: {
  label: string;
  title: string;
  items: readonly { name: string; description: string; url?: string }[];
  children?: ReactNode;
  theme?: string;
  id?: string;
}) {
  return (
    <section className={"dt-notes " + theme} id={id}>
      <div className="dt-notes-title">
        <p className="dt-label">{label}</p>
        <h2>{title}</h2>
        {children}
      </div>
      <div>
        {items.map(({ name, description, url }) => (
          <article key={name} data-scene="reveal">
            <h3>{url ? <a href={url}>{name}</a> : name}</h3>
            <p className="dt-copy">{description}</p>
            {url && (
              <a href={url} className="dt-underline">
                Explore {name.toLowerCase()}
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export function Questions({
  items,
  title = "Common questions",
  id,
}: {
  items: readonly { q: string; a: string }[];
  title?: string;
  id?: string;
}) {
  return (
    <section className="dt-questions" data-scene="reveal" id={id}>
      <h2>{title}</h2>
      <div>
        {items.map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p className="dt-copy">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Panel({
  label,
  title,
  copy,
  children,
  id,
  link,
  action,
  tone = "",
}: {
  label: string;
  title: string;
  copy: string;
  children: ReactNode;
  id?: string;
  link?: string;
  action?: string;
  tone?: string;
}) {
  return (
    <section className={"dt-panel " + tone} data-scene="reveal" id={id}>
      <div>
        <p className="dt-label">{label}</p>
        <h2>{title}</h2>
        <p className="dt-copy">{copy}</p>
        {link && (
          <a className="dt-underline" href={link}>
            {action}
          </a>
        )}
      </div>
      <div className="dt-feature">{children}</div>
    </section>
  );
}
