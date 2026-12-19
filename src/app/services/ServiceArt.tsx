import type { CSSProperties } from "react";
// Diagrams for the four service lines, in the order web, ai, security, growth.
const plates = [
  <svg
    className="ds-frame"
    style={{ "--bgds": "#ffca0a" } as CSSProperties}
    viewBox="0 0 540 320"
    role="img"
    aria-label="A dispatch table adapts to a narrow screen."
    xmlns="http://www.w3.org/2000/svg"
  >
    <g className="ds-web">
      <rect x="30" y="27" width="480" height="266" fill="#10100f" rx="14" />
      <rect x="33" y="61" width="474" height="229" fill="#f7f7f4" rx="11" />
      <rect x="55" y="139" width="430" height="1" fill="#dcdcd6" rx="0" />
      <rect x="55" y="189" width="430" height="1" fill="#dcdcd6" rx="0" />
      <rect x="55" y="239" width="430" height="1" fill="#dcdcd6" rx="0" />
    </g>
    <g className="ds-orders">
      <circle cx="53" cy="45" r="4" fill="#ffca0a" />
      <circle cx="68" cy="45" r="4" fill="#f7f7f4" />
      <circle cx="83" cy="45" r="4" fill="#f7f7f4" />
      <text x="54" y="119" fontSize="31" fill="#10100f" textAnchor="start" className="">
        Pickups
      </text>
      <g className="ds-a">
        <text x="54" y="173" fontSize="19" fill="#10100f" textAnchor="start" className="">
          #4827
        </text>
        <text x="189" y="173" fontSize="20" fill="#10100f" textAnchor="start" className="">
          West Village
        </text>
      </g>
      <g className="ds-c">
        <text x="54" y="173" fontSize="19" fill="#10100f" textAnchor="start" className="">
          West Village
        </text>
      </g>
      <g className="ds-row">
        <text x="484" y="173" fontSize="18" fill="#10100f" textAnchor="end" className="">
          18 min
        </text>
      </g>
      <g className="ds-a">
        <text x="54" y="223" fontSize="19" fill="#10100f" textAnchor="start" className="">
          #4706
        </text>
        <text x="189" y="223" fontSize="20" fill="#10100f" textAnchor="start" className="">
          Tribeca
        </text>
      </g>
      <g className="ds-c">
        <text x="54" y="223" fontSize="19" fill="#10100f" textAnchor="start" className="">
          Tribeca
        </text>
      </g>
      <g className="ds-row">
        <text x="484" y="223" fontSize="18" fill="#10100f" textAnchor="end" className="">
          26 min
        </text>
      </g>
      <g className="ds-a">
        <text x="54" y="273" fontSize="19" fill="#10100f" textAnchor="start" className="">
          #NEW
        </text>
        <text x="189" y="273" fontSize="20" fill="#10100f" textAnchor="start" className="">
          New pickup
        </text>
      </g>
      <g className="ds-c">
        <text x="54" y="273" fontSize="19" fill="#10100f" textAnchor="start" className="">
          New pickup
        </text>
      </g>
      <g className="ds-row">
        <text x="484" y="273" fontSize="18" fill="#10100f" textAnchor="end" className="">
          Pending
        </text>
      </g>
    </g>
    <g className="ds-c">
      <path
        d="M118 136v48M422 136v48"
        stroke="#10100f"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  </svg>,
  <svg
    className="ds-frame"
    style={{ "--bgds": "#dcdcd6" } as CSSProperties}
    viewBox="0 0 540 320"
    role="img"
    aria-label="A rescheduling email becomes a draft that needs human review."
    xmlns="http://www.w3.org/2000/svg"
  >
    <g className="ds-message">
      <rect x="152" y="65" width="236" height="190" fill="#f7f7f4" rx="6" />
      <rect x="152" y="65" width="236" height="45" fill="#10100f" rx="6" />
      <rect x="152" y="99" width="236" height="11" fill="#10100f" rx="0" />
      <text x="170" y="94" fontSize="15" fill="#f7f7f4" textAnchor="start" className="ds-meta">
        INBOX
      </text>
      <path
        d="M340 78h27v18h-27zM340 78l13 10 14-10"
        stroke="#ffca0a"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      <text x="170" y="149" fontSize="23" fill="#10100f" textAnchor="start" className="">
        “Can we move
      </text>
      <g className="ds-b">
        <rect x="168" y="158" width="177" height="27" fill="#ffca0a" rx="2" />
      </g>
      <text x="170" y="179" fontSize="23" fill="#10100f" textAnchor="start" className="">
        Friday’s meeting
      </text>
      <g className="ds-b">
        <rect x="168" y="188" width="139" height="27" fill="#ffca0a" rx="2" />
      </g>
      <text x="170" y="209" fontSize="23" fill="#10100f" textAnchor="start" className="">
        to 3:30 pm?”
      </text>
    </g>
    <g className="ds-fields">
      <g className="ds-b">
        <rect x="259" y="31" width="260" height="257" fill="#10100f" rx="8" />
        <text x="280" y="65" fontSize="15" fill="#ffca0a" textAnchor="start" className="ds-meta">
          CHANGE REQUEST
        </text>
        <text x="280" y="101" fontSize="15" fill="#f7f7f4" textAnchor="start" className="ds-meta">
          DAY
        </text>
        <text x="494" y="101" fontSize="22" fill="#f7f7f4" textAnchor="end" className="">
          Friday
        </text>
        <path
          d="M280 116h214"
          stroke="#575752"
          strokeWidth="1"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        <text x="280" y="146" fontSize="15" fill="#f7f7f4" textAnchor="start" className="ds-meta">
          TIME
        </text>
        <text x="494" y="146" fontSize="22" fill="#f7f7f4" textAnchor="end" className="">
          3:30 pm
        </text>
        <path
          d="M280 162h214"
          stroke="#575752"
          strokeWidth="1"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        <g className="ds-c">
          <g className="ds-slide">
            <text x="280" y="191" fontSize="18" fill="#f7f7f4" textAnchor="start" className="">
              “We can move your
            </text>
            <text x="280" y="214" fontSize="18" fill="#f7f7f4" textAnchor="start" className="">
              meeting to 3:30 pm.”
            </text>
          </g>
        </g>
        <g className="ds-d">
          <rect x="279" y="232" width="215" height="38" fill="#ffca0a" rx="4" />
          <text x="386" y="258" fontSize="19" fill="#10100f" textAnchor="middle" className="">
            Ready for review
          </text>
        </g>
      </g>
    </g>
  </svg>,
  <svg
    className="ds-frame"
    style={{ "--bgds": "#10100f" } as CSSProperties}
    viewBox="0 0 540 320"
    role="img"
    aria-label="Private records are masked when access changes from dispatcher to driver."
    xmlns="http://www.w3.org/2000/svg"
  >
    <text x="30" y="64" fontSize="15" fill="#ffca0a" textAnchor="start" className="ds-meta">
      VIEW AS
    </text>
    <g className="ds-away">
      <text x="30" y="106" fontSize="31" fill="#f7f7f4" textAnchor="start" className="">
        Dispatcher
      </text>
    </g>
    <g className="ds-c">
      <text x="30" y="106" fontSize="31" fill="#f7f7f4" textAnchor="start" className="">
        Driver
      </text>
    </g>
    <path
      d="M30 127h158"
      stroke="#55554e"
      strokeWidth="1"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    />
    <g className="ds-away">
      <text x="30" y="160" fontSize="18" fill="#f7f7f4" textAnchor="start" className="">
        All pickups
      </text>
    </g>
    <g className="ds-c">
      <text x="30" y="160" fontSize="18" fill="#f7f7f4" textAnchor="start" className="">
        Assigned only
      </text>
    </g>
    <g className="ds-c">
      <path
        d="M53 225v-15a14 14 0 0 1 28 0v15"
        stroke="#f7f7f4"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="42" y="221" width="50" height="40" fill="#ffca0a" rx="5" />
      <circle cx="67" cy="239" r="5" fill="#10100f" />
      <path
        d="M67 239v9"
        stroke="#10100f"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
    </g>
    <rect x="218" y="29" width="293" height="262" fill="#f7f7f4" rx="5" />
    <text x="238" y="62" fontSize="15" fill="#10100f" textAnchor="start" className="ds-meta">
      PICKUP RECORDS
    </text>
    <rect x="234" y="80" width="260" height="56" fill="#ffca0a" rx="3" />
    <text x="245" y="115" fontSize="20" fill="#10100f" textAnchor="start" className="">
      West Village
    </text>
    <text x="483" y="114" fontSize="15" fill="#10100f" textAnchor="end" className="ds-meta">
      #4827
    </text>
    <path
      d="M379 109l8 8 15-18"
      stroke="#10100f"
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    />
    <rect x="234" y="147" width="260" height="56" fill="#dcdcd6" rx="3" />
    <text x="245" y="182" fontSize="20" fill="#10100f" textAnchor="start" className="">
      Tribeca
    </text>
    <text x="483" y="181" fontSize="15" fill="#10100f" textAnchor="end" className="ds-meta">
      #4706
    </text>
    <g className="ds-redact">
      <rect x="242" y="162" width="245" height="26" fill="#10100f" rx="2" />
    </g>
    <rect x="234" y="214" width="260" height="56" fill="#dcdcd6" rx="3" />
    <text x="245" y="249" fontSize="20" fill="#10100f" textAnchor="start" className="">
      New pickup
    </text>
    <text x="483" y="248" fontSize="15" fill="#10100f" textAnchor="end" className="ds-meta">
      #NEW
    </text>
    <g className="ds-redact">
      <rect x="242" y="229" width="245" height="26" fill="#10100f" rx="2" />
    </g>
    <g className="ds-scan">
      <g className="ds-away">
        <path
          d="M234 146v126"
          stroke="#ffca0a"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  </svg>,
  <svg
    className="ds-frame"
    style={{ "--bgds": "#ffca0a" } as CSSProperties}
    viewBox="0 0 540 320"
    role="img"
    aria-label="The search query matches a specific landing page."
    xmlns="http://www.w3.org/2000/svg"
  >
    <g className="ds-listing">
      <g className="ds-b">
        <rect x="50" y="122" width="440" height="173" fill="#f7f7f4" rx="7" />
        <text x="74" y="158" fontSize="15" fill="#10100f" textAnchor="start" className="ds-meta">
          BOOKING PAGE
        </text>
        <g className="ds-redact">
          <rect x="72" y="175" width="271" height="37" fill="#ffca0a" rx="2" />
        </g>
        <text x="74" y="203" fontSize="32" fill="#10100f" textAnchor="start" className="">
          Consultations
        </text>
        <text x="74" y="237" fontSize="21" fill="#10100f" textAnchor="start" className="">
          Choose an appointment time.
        </text>
        <path
          d="M236 245H370"
          stroke="#10100f"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
          className="ds-stroke"
          pathLength="1"
        />
      </g>
    </g>
    <g className="ds-search">
      <rect x="33" y="114" width="474" height="75" fill="#10100f" rx="40" />
      <circle cx="72" cy="148" r="13" fill="#f7f7f4" />
      <circle cx="72" cy="148" r="10" fill="#10100f" />
      <path
        d="M82 158l12 12"
        stroke="#f7f7f4"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      <text x="111" y="160" fontSize="24" fill="#f7f7f4" textAnchor="start" className="">
        book a consultation online
      </text>
      <g className="ds-a">
        <path
          d="M460 135v33"
          stroke="#ffca0a"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  </svg>,
];

export const serviceArt = {
  web: plates[0],
  ai: plates[1],
  security: plates[2],
  growth: plates[3],
};
