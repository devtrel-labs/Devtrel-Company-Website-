import Image from "next/image";
import { useState } from "react";

const splits = [310, 302, 292, 289, 282];
const average = 295;

function formatTime(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export default function RunningDemo() {
  const [selected, select] = useState(splits.length - 1);
  const pace = splits[selected];
  const difference = pace - average;

  return (
    <div className="run-body">
      <div className="run-picture">
        <Image
          unoptimized
          src="/motion/sprint.webp"
          width={1672}
          height={941}
          alt="Runner in motion"
        />
      </div>
      <div className="run-screen">
        <h3>Morning run</h3>
        <div className="records">
          <div>
            Distance<b>5.02 km</b>
          </div>
          <div>
            Time<b>24:41</b>
          </div>
          <div>
            Avg. pace<b>4:55 /km</b>
          </div>
        </div>
        <h4>Pace by kilometre</h4>
        <div id="kilometres">
          {splits.map((seconds, index) => (
            <button
              key={index}
              type="button"
              aria-label={"Kilometre " + (index + 1) + ", " + formatTime(seconds)}
              aria-pressed={index === selected}
              onClick={() => select(index)}
            >
              <span>{index + 1}</span>
              <i style={{ width: 40 + (310 - seconds) * 1.1 + "%" }} />
              <span>{formatTime(seconds)}</span>
            </button>
          ))}
        </div>
        <p id="run-note" aria-live="polite">
          {pace === Math.min(...splits) && "Fastest kilometre. "}
          Kilometre {selected + 1} was {Math.abs(difference)} seconds{" "}
          {difference > 0 ? "slower" : "faster"} than the average pace.
        </p>
      </div>
    </div>
  );
}
