"use client";
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type Ref,
} from "react";
import { budgets, serviceOptions, timelines, type BriefDraft } from "@/content/brief";

const options = serviceOptions.map((o) => [o.id, o.short] as const); // Links and buttons from before the four service lines.
const renamed: Record<string, string> = {
  mobile: "web",
  seo: "growth",
  social: "growth",
  ads: "growth",
};

export type BriefHandle = { prepare: (service?: string) => void };
export type CallRequest = { at: string; label: string };

function draftOf(form: HTMLFormElement): BriefDraft {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "").trim();
  return {
    name: text("name"),
    email: text("email"),
    company: text("company"),
    services: data.getAll("services").map(String),
    budget: text("budget"),
    timeline: text("timeline"),
    project: text("project"),
  };
}

function zone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
}

export default function ProjectBrief({
  ref,
  standalone = false,
  call,
  onClearCall,
  onSent,
  onDraft,
  afterSent,
}: {
  ref?: Ref<BriefHandle>;
  standalone?: boolean;
  /** A preferred consultation time chosen on the Contact page. */
  call?: CallRequest | null;
  onClearCall?: () => void;
  onSent?: (brief: BriefDraft) => void;
  /** Reports what the visitor has typed, so a booking can reuse it. */
  onDraft?: (draft: BriefDraft) => void;
  /** Extra actions shown after a brief is sent. */
  afterSent?: ReactNode;
}) {
  const [services, setServices] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"ready" | "sending" | "sent">("ready");
  const [sentCall, setSentCall] = useState<CallRequest | null>(null);
  const pending = status === "sending";
  const sent = status === "sent";
  const confirmation = useRef<HTMLDivElement>(null);
  const automatic = useRef<string | null>(null);
  const lastAttempt = useRef<{ payload: string; id: string } | null>(null);
  const request = useRef<AbortController | null>(null);
  const prefix = standalone ? "page-brief" : "dialog-brief";

  useEffect(() => {
    if (!standalone) return;
    const names = new URLSearchParams(location.search)
      .getAll("service")
      .map((name) => renamed[name] || name);
    const selected = options.map(([k]) => k).filter((k) => k !== "unsure" && names.includes(k));
    if (selected.length) setServices(selected);
  }, [standalone]);
  useImperativeHandle(ref, () => ({
    prepare(name) {
      if (request.current) return;
      setStatus("ready");
      setMessage("");
      const service = name && (renamed[name] || name);
      if (service && options.some(([value]) => value === service)) {
        // Replace only the previous automatic choice. Preserve manual selections.
        const previous = automatic.current;
        automatic.current = service;
        setServices((current) => [
          ...current.filter(
            (value) => value !== previous && value !== "unsure" && value !== service,
          ),
          service,
        ]);
      }
    },
  }));

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    const panel = confirmation.current;
    if (sent && panel && (standalone || panel.closest("dialog")?.open)) panel.focus();
  }, [sent, standalone]);

  function choose(service: string, checked: boolean) {
    automatic.current = null;
    setMessage("");
    setServices((current) => {
      if (!checked) return current.filter((value) => value !== service);
      if (service === "unsure") return ["unsure"];
      return [...current.filter((value) => value !== "unsure"), service];
    });
  }

  async function sendInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!data.has("services")) {
      setMessage("Choose a service or select Help me decide.");
      form.querySelector<HTMLInputElement>('input[name="services"]')?.focus();
      return;
    }
    const project = String(data.get("project")).trim();
    if (project.length < 10) {
      setMessage("Write at least 10 characters about your project.");
      form.querySelector("textarea")?.focus();
      return;
    }

    const record = {
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      company: String(data.get("company") ?? "").trim(),
      services: data.getAll("services"),
      budget: String(data.get("budget") ?? ""),
      timeline: String(data.get("timeline") ?? ""),
      project,
      call: call?.at ?? "",
      timezone: zone(),
      website: data.get("website"),
    };
    const controller = new AbortController();
    request.current = controller;
    setStatus("sending");
    setMessage("");
    const timeout = setTimeout(() => controller.abort(), 17_000);
    try {
      // Reuse the ID on retries in case the server saved a timed-out submission.
      const payload = JSON.stringify(record);
      if (lastAttempt.current?.payload !== payload) {
        lastAttempt.current = { payload, id: crypto.randomUUID() };
      }
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: lastAttempt.current.id, ...record }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setMessage(result.error || "Please check the details and try again.");
        setStatus("ready");
        return;
      }
      form.reset();
      lastAttempt.current = null;
      automatic.current = null;
      setServices([]);
      setSentCall(call ?? null);
      setStatus("sent");
      onSent?.({ ...record, services: record.services.map(String) });
    } catch {
      setMessage("We couldn’t confirm receipt. Check your connection and try again.");
      setStatus("ready");
    } finally {
      clearTimeout(timeout);
      request.current = null;
    }
  }

  return (
    <>
      <form
        action="/api/inquiries"
        method="post"
        onSubmit={sendInquiry}
        onChange={(event) => onDraft?.(draftOf(event.currentTarget))}
        hidden={sent}
        aria-busy={pending}
      >
        <h2 id={sent ? undefined : "brief-title"}>
          {standalone ? "Your project brief" : "Start a project"}
          <span>.</span>
        </h2>
        <p>Tell us what you’re working on. We’ll use your email to follow up about this project.</p>
        {call && (
          <div className="brief-call" role="group" aria-label="Requested meeting time">
            <p>
              <small>Requested meeting</small>
              <strong>{call.label}</strong>
            </p>
            <button type="button" className="under" onClick={onClearCall} disabled={pending}>
              Remove
            </button>
          </div>
        )}
        <div className="contact-fields">
          <label>
            Your name
            <input
              autoComplete="name"
              name="name"
              required
              maxLength={100}
              placeholder="Full name"
              disabled={pending}
            />
          </label>
          <label>
            Work email
            <input
              type="email"
              name="email"
              autoComplete="email"
              maxLength={254}
              required
              placeholder="name@company.com"
              disabled={pending}
            />
          </label>
        </div>
        <label>
          <span>
            Company <small className="optional">Optional</small>
          </span>
          <input
            name="company"
            autoComplete="organization"
            maxLength={120}
            placeholder="Company or project name"
            disabled={pending}
          />
        </label>
        <fieldset disabled={pending}>
          <legend>
            What do you need? <small>Select all that apply</small>
          </legend>
          <div className="choices">
            {options.map(([value, label]) => (
              <label key={value}>
                <input
                  type="checkbox"
                  name="services"
                  value={value}
                  checked={services.includes(value)}
                  onChange={(event) => choose(value, event.target.checked)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="contact-fields">
          <label htmlFor={prefix + "-budget"}>
            Budget range
            <select
              id={prefix + "-budget"}
              name="budget"
              required
              defaultValue=""
              disabled={pending}
            >
              <option value="" disabled>
                Choose a range
              </option>
              {budgets.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor={prefix + "-timeline"}>
            When do you want to start?
            <select
              id={prefix + "-timeline"}
              name="timeline"
              required
              defaultValue=""
              disabled={pending}
            >
              <option value="" disabled>
                Choose a timeline
              </option>
              {timelines.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Project overview
          <textarea
            name="project"
            placeholder="What would you like to change or build? Mention any deadline."
            rows={3}
            minLength={10}
            maxLength={3000}
            required
            disabled={pending}
          />
        </label>
        <label className="trap" aria-hidden="true">
          Website
          <input type="text" name="website" autoComplete="off" tabIndex={-1} disabled={pending} />
        </label>
        <p>
          Leave out passwords and private customer records.{" "}
          <a
            style={{ textDecoration: "underline" }}
            href="/privacy"
            target="_blank"
            rel="noreferrer"
          >
            How we use your information
          </a>
        </p>
        <div className="form-actions">
          <button className="primary" type="submit" disabled={pending}>
            {pending ? "Sending…" : call ? "Request this meeting" : "Send inquiry"}
          </button>
          <p role="status">{message}</p>
        </div>
      </form>
      <div className="success" hidden={!sent} ref={confirmation} tabIndex={-1}>
        <h2 id={sent ? "brief-title" : undefined}>
          {sentCall ? "Meeting requested" : "Inquiry received"}
          <b>.</b>
        </h2>
        <p>
          {sentCall
            ? `We’ll confirm ${sentCall.label} or suggest the closest alternative by email.`
            : "Your brief is in our project inbox. We’ll use the email you provided to follow up."}
        </p>
        <div className="success-actions">
          {afterSent}
          <button
            className={afterSent ? "under" : "primary"}
            type="button"
            onClick={(event) => {
              setSentCall(null);
              if (standalone) setStatus("ready");
              else event.currentTarget.closest("dialog")?.close();
            }}
          >
            {standalone ? "Write another brief" : "Done"}
          </button>
        </div>
      </div>
    </>
  );
}
