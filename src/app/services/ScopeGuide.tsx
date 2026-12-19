"use client";

import { useState } from "react";

const goals = [
  {
    label: "Build",
    title: "A new product",
    ask: "Who will use it, and what should they be able to finish on their first visit?",
    scope:
      "Sketch one task from start to finish. Test the steps with someone who would use it before estimating the full build.",
    decision: "Which features can wait until people have tried the first version?",
  },
  {
    label: "Improve",
    title: "An existing product",
    ask: "Where do people get stuck? Describe the last time someone needed help to finish a task.",
    scope:
      "Trace that task on the affected device. Identify the smallest change that would remove the obstacle.",
    decision: "Can we fix this step while keeping the rest of your system in place?",
  },
  {
    label: "Automate",
    title: "A repetitive task",
    ask: "What information does someone copy from one tool into another, and how often?",
    scope:
      "Map one request using sample data. Separate predictable rules from decisions that need someone’s judgment.",
    decision: "What can the software do on its own, and where should it pause for approval?",
  },
  {
    label: "Grow",
    title: "Better inquiries",
    ask: "Which customers do you want to reach, and what makes an inquiry useful to your team?",
    scope:
      "Follow one search or ad through to your inbox. Check whether the page answers the question that brought someone there.",
    decision: "Do you need more visitors, a clearer offer or a better way to follow up?",
  },
] as const;

export default function ScopeGuide() {
  const [choice, setChoice] = useState(0);
  const goal = goals[choice];
  return (
    <div className="svc-brief">
      <div className="svc-goals" role="group" aria-label="What would you like to do?">
        {goals.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === choice}
            aria-controls="scope-guide"
            onClick={() => setChoice(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="svc-page" id="scope-guide" aria-live="polite" aria-atomic="true">
        <div key={choice}>
          <h3>{goal.title}</h3>
          <dl>
            <div>
              <dt>Tell us</dt>
              <dd>{goal.ask}</dd>
            </div>
            <div>
              <dt>First step</dt>
              <dd>{goal.scope}</dd>
            </div>
            <div>
              <dt>Decide together</dt>
              <dd>{goal.decision}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
