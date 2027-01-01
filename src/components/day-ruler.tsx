import { getHere } from "@/lib/queries";
import { Clock, WeatherText } from "./clock";
import { Ruler } from "./ruler";

/** Tinggi matahari sepanjang hari di kota yang dipilih di studio. weather: tulis cuacanya di samping jam. */
export async function DayRuler({ weather = false }: { weather?: boolean }) {
  const { name, timeZone, sun } = await getHere();
  const height = (p: number) => {
    const t = (p * 24 - sun.rise) / (sun.set - sun.rise);
    return t > 0 && t < 1 ? 7 + 66 * Math.sin(Math.PI * t) : 7;
  };
  return (
    <Ruler
      label={`Height of the sun in ${name} through the day, with the current time marked`}
      height={height}
      labels={[0, 6, 12, 18, 24].map((h) => ({ at: h / 24, text: `${String(h).padStart(2, "0")}:00` }))}
    >
      <Clock name={name} timeZone={timeZone}>
        {weather && <WeatherText />}
      </Clock>
    </Ruler>
  );
}
