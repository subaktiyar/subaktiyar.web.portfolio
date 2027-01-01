import { JakartaClock } from "./jakarta-clock";
import { Ruler } from "./ruler";

// Perkiraan matahari terbit dan terbenam di Jakarta, dalam jam
const SUNRISE = 5.7;
const SUNSET = 18.2;

function sunHeight(p: number) {
  const t = (p * 24 - SUNRISE) / (SUNSET - SUNRISE);
  return t > 0 && t < 1 ? 7 + 66 * Math.sin(Math.PI * t) : 7;
}

export function DayRuler() {
  return (
    <Ruler
      label="Height of the sun in Jakarta through the day, with the current time marked"
      height={sunHeight}
      labels={[0, 6, 12, 18, 24].map((h) => ({ at: h / 24, text: `${String(h).padStart(2, "0")}:00` }))}
    >
      <JakartaClock />
    </Ruler>
  );
}
