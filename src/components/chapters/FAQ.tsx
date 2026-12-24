const questions = [
  {
    art: "piece",
    question: "How can we get to know your team",
    answer:
      "Devtrel is a new studio. Meet the people who would do the work, ask about their individual experience and agree on a small first step you can review before going further.",
  },
  {
    art: "connect",
    question: "Can we keep our current tools",
    answer:
      "We’ll check the tools you already use and how they connect. For example, we can link a booking form to your CRM so your team can keep working in the same place.",
  },
  {
    art: "time",
    question: "How much will it cost, and how long will it take",
    answer:
      "The estimate depends on the first release, your existing setup and any fixed deadlines. Share a brief and we’ll outline the work, timing and cost before you commit.",
  },
  {
    art: "lock",
    question: "How do you protect our data in AI workflows",
    answer:
      "Together we decide which data the workflow can read, where it can go and when a person needs to approve a step. We test with sample records before connecting live data.",
  },
  {
    art: "support",
    question: "What happens after launch",
    answer:
      "We can train your team and hand things over, or stay on for maintenance, new features and security reviews. We’ll agree on support and response times before launch.",
  },
];

export default function FAQ() {
  return (
    <section className="ask-story" id="faq" aria-labelledby="ask-title">
      <div className="ask-stage">
        <div className="ask-head">
          <h2 id="ask-title" className="eyebrow">FAQ</h2>
          <div className="ask-index" role="group" aria-label="Choose a question">
            {questions.map(({ art, question }, index) => (
              <button
                key={art}
                type="button"
                aria-label={question + "?"}
                aria-controls={"question-" + art}
                aria-current={index === 0 ? "step" : undefined}
              >
                <span />
              </button>
            ))}
            <span className="ask-count" aria-hidden="true">
              <b>01</b> / {String(questions.length).padStart(2, "0")}
            </span>
          </div>
        </div>
        <div className="ask-stage-body">
          {questions.map(({ art, question, answer }, index) => (
            <article key={art} className="ask-scene" id={"question-" + art}>
              <div className="ask-object">
                <img
                  src={"/story/faq/" + art + ".webp"}
                  alt=""
                  width={840}
                  height={840}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="ask-copy">
                <h3>
                  {question}
                  <span>?</span>
                </h3>
                <p id={"answer-" + (index + 1)}>{answer}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="ask-skip">
          <button type="button" data-prev="">
            Previous
          </button>
          <button type="button" data-reveal="">
            Show answer
          </button>
          <button type="button" data-next="">
            Next question
          </button>
        </div>
        <div className="ask-sr" role="status" aria-live="polite" aria-atomic="true" />
      </div>
    </section>
  );
}
