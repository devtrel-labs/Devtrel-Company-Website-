"use client";

import { useState } from "react";
import "./lab.css";

type PickerProps = {
  label: string;
  choices: string[];
  current: number;
  onSelect: (index: number) => void;
};

function Picker({ label, choices, current, onSelect }: PickerProps) {
  return (
    <div className="lab-pick" role="group" aria-label={label}>
      {choices.map((choice, i) => (
        <button type="button" key={choice} aria-pressed={current === i} onClick={() => onSelect(i)}>
          {choice}
        </button>
      ))}
    </div>
  );
}

function Parcel({ large = false }: { large?: boolean }) {
  return (
    <svg className={large ? "lab-box lab-big" : "lab-box"} viewBox="0 0 120 128" aria-hidden="true">
      <path d="M5 34 60 4l55 30-55 31Z" fill="#ffe692" />
      <path d="M5 34v60l55 30V64Z" fill="#ffca0a" />
      <path d="M60 64v60l55-30V34Z" fill="#c89306" />
      <path d="m26 22 56 31v22l13-7V45L40 15Z" fill="#191916" />
      <path d="m15 70 26 14v22L15 92Z" fill="#fff" />
      <path d="m19 77 18 10m-18-5 14 8m-14-3 18 10" fill="none" stroke="#151513" strokeWidth="2" />
    </svg>
  );
}

const jobs = [
  ["4827", "West Village", "10:30 am"],
  ["4706", "Tribeca", "11:15 am"],
  ["4819", "SoHo", "1:00 pm"],
];

function Mobile() {
  const [step, setStep] = useState(0);
  return (
    <div className="lab-handset">
      <div className="lab-rings" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="lab-device">
        <div className="lab-top">
          <b>10:26</b>
          <span aria-hidden="true" />
          <b>{step === 2 ? "Online" : "Offline"}</b>
        </div>
        <Parcel large />
        <span className="lab-overline">Example · No signal</span>
        <div className="lab-title" aria-live="polite">
          {["Pickup complete?", "Saved offline", "Pickup synced"][step]}
        </div>
        <div className="lab-detail">
          {
            [
              "There’s no signal. You can still record this stop.",
              "One update is waiting on this phone.",
              "Dispatch received one update. The queue is empty.",
            ][step]
          }
        </div>
        <button type="button" className="lab-action" onClick={() => setStep((step + 1) % 3)}>
          {["Save pickup", "Reconnect", "Try again"][step]}
        </button>
      </div>
    </div>
  );
}

const slots = ["2:30 pm", "3:30 pm", "4:30 pm"];
function Automation() {
  const [slot, choose] = useState(1);
  const [approved, setApproval] = useState(false);
  return (
    <div className="lab-ai">
      <div className="lab-thread">
        <span className="lab-overline">Example request</span>
        <div className="lab-message">Could we move Friday’s meeting to 3:30 pm?</div>
      </div>
      <div className="lab-compose">
        <div className="lab-line">
          <b>AI draft</b>
          <span className="lab-note" role="status">
            {approved ? "Approved · unsent" : "Review needed"}
          </span>
        </div>
        {!approved && (
          <Picker label="Proposed meeting time" current={slot} choices={slots} onSelect={choose} />
        )}
        <div className="lab-reply" aria-live="polite">
          {slot === 1
            ? "Friday at 3:30 pm works. I’ll update the booking and send a new confirmation."
            : "Would Friday at " +
              slots[slot] +
              " work instead? I can update the booking once you confirm."}
        </div>
        <button type="button" className="lab-action" onClick={() => setApproval(!approved)}>
          {approved ? "Edit draft" : "Approve draft"}
        </button>
      </div>
    </div>
  );
}

function Security() {
  const [driver, view] = useState(0);
  return (
    <div className="lab-security">
      <div className="lab-vault">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <g stroke="currentColor" fill="none" strokeWidth="2">
            <circle cx="50" cy="50" r="47" strokeDasharray="2 4" />
            <circle cx="50" cy="50" r="39" />
            <path
              className="lab-shackle"
              data-closed={driver}
              d="M37 47V37a13 13 0 0 1 26 0v10"
              strokeWidth="6"
            />
          </g>
          <rect x="28" y="44" width="44" height="32" rx="5" fill="currentColor" />
          <path d="M50 54v12" stroke="#ffca0a" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <div className="lab-title" aria-live="polite">
          {driver ? "My route" : "All routes"}
        </div>
        <div>{driver ? "1 assigned pickup" : "3 scheduled pickups"}</div>
        <Picker
          label="View as"
          current={driver}
          choices={["Dispatcher", "Driver"]}
          onSelect={view}
        />
      </div>
      <div className="lab-permissions">
        <div className="lab-overline">Sample permissions</div>
        {jobs.map(([id, place, time], i) =>
          driver && i > 0 ? (
            <div className="lab-record" key={i} aria-label="Restricted pickup">
              <span className="lab-redacted" aria-hidden="true" />
              <span>Restricted</span>
            </div>
          ) : (
            <div className="lab-record" key={i}>
              <div>
                <b>{place}</b>
                <span>
                  #{id} · {time}
                </span>
              </div>
              <span>Visible</span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

const searches = [
  [
    "Booking",
    "book a consultation online",
    "Book a consultation",
    "Show open appointment times, how long the call takes and how to confirm.",
    "Booking page",
  ],
  [
    "Pricing",
    "how much does a consultation cost",
    "Consultation fees",
    "Explain the fee, what it includes and any extra costs before someone books.",
    "Pricing guide",
  ],
  [
    "Support",
    "how to reschedule a call",
    "Move an appointment",
    "Give steps to change a date, the cut-off time and a contact for urgent changes.",
    "Help center",
  ],
];
function Search() {
  const [kind, choose] = useState(0);
  const [, query, title, summary, path] = searches[kind];
  return (
    <div className="lab-search">
      <Picker
        label="Search intent"
        choices={searches.map((r) => r[0])}
        current={kind}
        onSelect={choose}
      />
      <div className="lab-query">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          aria-hidden="true"
        >
          <circle cx="13" cy="13" r="10" />
          <path d="m20 20 9 9" />
        </svg>
        {query}
      </div>
      <div className="lab-result" aria-live="polite">
        <div className="lab-line">
          <div>
            <b>Suggested page</b>
            <div className="lab-detail">{path}</div>
          </div>
        </div>
        <div className="lab-title" key={kind}>
          {title}
        </div>
        <div>{summary}</div>
      </div>
    </div>
  );
}

const labs = {
  mobile: Mobile,
  ai: Automation,
  security: Security,
  seo: Search,
};
export default function ServiceLab({ id }: { id: string }) {
  if (!Object.hasOwn(labs, id)) return null;
  const Demo = labs[id as keyof typeof labs];
  return (
    <div className="lab-demo" role="group" aria-label="Illustration with sample data">
      <Demo />
    </div>
  );
}
