import { meta, Book, Intro, Questions } from "@/components/agency/Book";
import Art from "@/components/agency/Art";
import ContactDesk from "@/components/contact/ContactDesk";
import Coverage from "@/components/contact/Coverage";
import { presales } from "@/content/faq";
import { site } from "@/content/site";
import { bookingPath } from "@/content/booking";
import "./contact.css";

export const metadata = meta(
  "Contact",
  `Send Devtrel a project brief or book a meeting with our engineers. Pick a meeting time in your own time zone, or write to us and get a reply within ${site.replyWithin}.`,
);

const { email, phone, whatsapp, linkedin } = site.channels;
const channels = [
  email && { name: "Email", value: email, href: "mailto:" + email },
  phone && { name: "Phone", value: phone, href: "tel:" + phone.replace(/[^\d+]/g, "") },
  whatsapp && { name: "WhatsApp", value: "+" + whatsapp, href: "https://wa.me/" + whatsapp },
  linkedin && { name: "LinkedIn", value: "Devtrel on LinkedIn", href: linkedin },
].filter((c): c is { name: string; value: string; href: string } => Boolean(c));

const options = [
  {
    id: "book",
    href: bookingPath,
    name: "Book a meeting",
    description: `Pick a time in your own time zone. The first ${site.consultation.minutes}-minute discovery meeting is free.`,
  },
  {
    href: "#brief",
    name: "Send a project brief",
    description: "Describe the project and we’ll reply with questions or a suggested first step.",
  },
  ...(channels.length
    ? [
        {
          href: "#channels",
          name: "Contact us directly",
          description: "Email, call or message the team.",
        },
      ]
    : []),
];

export default function Contact() {
  return (
    <Book active="Contact">
      <Intro
        title="Let’s discuss your next project."
        label="Contact Devtrel"
        copy={`Book a meeting at a time that suits you, or send a project brief if you’d rather start in writing. We reply within ${site.replyWithin}, and nothing you send commits you to anything.`}
        href={bookingPath}
        cta="Book a meeting"
        secondary={{ href: "#brief", label: "Send a project brief" }}
      >
        <Art name="contact" />
      </Intro>
      <nav className="ct-options" id="start" aria-label="Ways to get in touch">
        {options.map((o, i) => (
          <a key={o.href} id={"id" in o ? o.id : undefined} href={o.href} data-scene="reveal">
            <span>{String(i + 1).padStart(2, "0")}</span>
            <strong>{o.name}</strong>
            <span className="dt-copy">{o.description}</span>
          </a>
        ))}
      </nav>
      <ContactDesk />
      {channels.length > 0 && (
        <section className="ct-channels" id="channels" aria-labelledby="channels-title">
          <div>
            <p className="dt-label">Direct channels</p>
            <h2 id="channels-title">Prefer to reach out directly?</h2>
          </div>
          <ul>
            {channels.map((c) => (
              <li key={c.name}>
                <span>{c.name}</span>
                <a
                  href={c.href}
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
                >
                  {c.value}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Coverage />
      <Questions id="faq" title="Before you get in touch" items={presales} />
    </Book>
  );
}
