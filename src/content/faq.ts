import { site } from "./site";

// Short pre-sales answers for the Contact page.
export const presales = [
  {
    q: "What happens in the consultation meeting?",
    a: `It’s a ${site.consultation.minutes}-minute video meeting${site.consultation.free ? " at no cost" : ""}. We ask about the task that slows your team down, what you’ve tried and what a good result looks like. You leave with a suggested first step and what it would involve.`,
  },
  {
    q: "How quickly will you reply?",
    a: `We reply to briefs within ${site.replyWithin}. If you picked a preferred meeting time, we confirm it or suggest the closest alternative by email.`,
  },
  {
    q: "Do you sign an NDA?",
    a: "Yes. If you’d like one in place before sharing details, mention it in your brief and we’ll send it before the meeting. Until then, share an example without private customer data.",
  },
  {
    q: "Has Devtrel completed client work yet?",
    a: "We’re a new studio running our first pilot projects. Our team brings experience from earlier roles. Ask what each person contributed and how it relates to your project.",
  },
  {
    q: "How do you price a project?",
    a: "Most projects start with a fixed-fee discovery sprint or a fixed-scope first release. Ongoing work runs on a monthly retainer or a dedicated team. You see the price, deliverables and exclusions in writing before any paid work starts.",
  },
  {
    q: "Who owns the code and accounts?",
    a: "You do. Source code, designs, hosting and service accounts belong to your organization. We document how to manage access and billing at handover.",
  },
] as const;
