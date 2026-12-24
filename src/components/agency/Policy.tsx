import { Book, Intro } from "./Book";
import Art from "./Art";
import { calcom } from "@/content/booking";

// Shown only when online booking through Cal.com is switched on.
const booking: [string, string][] = calcom.username
  ? [
      [
        "Booking a meeting",
        "Consultation bookings are made through Cal.com, which handles the booking form, confirmation and reminder emails, rescheduling and cancellation. Booked meetings are added to our Google Calendar and usually include a Google Meet link, so your name, email, booking answers and the meeting time are processed by Cal.com and Google under their own privacy terms. Cal.com tells us when a booking is made, moved or cancelled, and we keep a record of its status and time, your name, email and time zone, and your answers about company, service, budget and timeline.",
      ],
    ]
  : [];

const notices = {
  privacy: [
    [
      "What you submit",
      "When you send a project brief, DevTrel Technologies receives your name, email address, company name if you add one, selected services, budget range, timeline, the project description you enter and any consultation time you request. The form also records your browser’s time zone so we can confirm meeting times correctly, and creates a request ID to avoid recording the same submission twice. Please leave out passwords, access keys and private customer records.",
    ],
    [
      "How we use it",
      "We use the information to understand your project, decide which questions to ask and contact you about the work. Submitting a brief does not subscribe you to a newsletter.",
    ],
    [
      "Where it goes",
      "The hosted site saves inquiries in a private database. The site owner can review submissions. Your project details do not appear on the public website. Hosting providers process the requests needed to deliver the site and store the form data.",
    ],
    [
      "Interactive examples",
      "The service illustrations use sample data. Changing a selection in an example only affects what you see on the page. To share information with us, use the inquiry form.",
    ],
    ...booking,
    [
      "Questions about your information",
      "To ask about a submission, request a correction or ask us to remove your information, use the contact form with the same email address and identify your request as a privacy inquiry. We may need to verify the request before responding.",
    ],
  ],
  terms: [
    [
      "Using this site",
      "DevTrel Technologies provides information about web and mobile development, AI automation, cybersecurity and compliance, and SEO and digital growth services. You may explore the examples and use the contact form to tell us about a possible project.",
    ],
    [
      "How to read the examples",
      "The scenarios and illustrations explain how software can work. They use sample data and make no claims about past client results. Interacting with an example does not reserve a service or send a message.",
    ],
    [
      "Project inquiries",
      "Submitting an inquiry or requesting a consultation time starts a conversation. A requested time is confirmed by email. The project scope, fees, delivery schedule, ownership and support arrangements are set out separately before paid work begins.",
    ],
    [
      "Responsible use",
      "Use the forms for genuine inquiries. Please avoid sending confidential records, passwords, spam or material you do not have permission to share. Contact us before reproducing the Devtrel name, artwork or written content.",
    ],
    [
      "Solution blueprints",
      "Our solution blueprints describe how we would approach a common problem. They are illustrative designs, not client case studies. Check the assumptions against your own systems before relying on them.",
    ],
  ],
};
export default function Policy({ kind }: { kind: "terms" | "privacy" }) {
  const priv = kind === "privacy",
    items = notices[kind];
  return (
    <Book active="Information" invite="Have a question?" action="Contact Devtrel">
      <Intro
        tone="dt-policy"
        label="DevTrel Technologies"
        title={priv ? "Your information." : "Using this site."}
        copy={
          priv
            ? "What happens to a project inquiry, from the fields you complete to the record we receive."
            : "A guide to our services, solution blueprints and inquiry form."
        }
        cta={priv ? "Read the privacy notice" : "Read the site terms"}
      >
        {priv ? <Art name="privacy" /> : <img alt="" src="/story/faq/piece.webp" />}
      </Intro>
      <div id="story" className="dt-essay">
        <aside className="dt-toc">
          <p className="dt-label">{priv ? "Privacy" : "Website terms"}</p>
          {items.map(([name], i) => (
            <a href={"#topic-" + i} key={i}>
              {name}
            </a>
          ))}
        </aside>
        <div className="dt-prose">
          {items.map(([name, copy], i) => (
            <section key={i} id={"topic-" + i} data-scene="reveal" className="dt-rise">
              <h2>{name}</h2>
              <p>{copy}</p>
            </section>
          ))}
          <a href={priv ? "/terms" : "/privacy"}>{priv ? "Website terms" : "Privacy notice"}</a>
        </div>
      </div>
    </Book>
  );
}
