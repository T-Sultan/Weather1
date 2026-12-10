import type { Condition } from "../lib/weatherCodes";

interface Props {
  condition: Condition;
  isDay?: boolean;
  size?: number;
}

/** Small stroke-based icon set so there are no image assets or emoji to depend on. */
export function WeatherIcon({ condition, isDay = true, size = 32 }: Props) {
  const sun = (
    <g className="icon-sun">
      <circle cx="12" cy="12" r="4" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1="12" y1="3" x2="12" y2="5" transform={`rotate(${a} 12 12)`} />
      ))}
    </g>
  );
  const moon = <path className="icon-sun" d="M15.5 4.5a7 7 0 1 0 4 11.5 6 6 0 0 1-4-11.5z" />;
  const cloud = (
    <path className="icon-cloud" d="M7 18h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7 9.5 4.25 4.25 0 0 0 7 18z" />
  );
  const smallCloud = (
    <path className="icon-cloud" d="M9 19h9a3.5 3.5 0 0 0 .4-6.98A4.8 4.8 0 0 0 9.2 11 4 4 0 0 0 9 19z" />
  );
  const drops = (n: number) =>
    Array.from({ length: n }, (_, i) => (
      <line key={i} className="icon-rain" x1={8 + i * 4} y1="20" x2={7 + i * 4} y2="22.5" />
    ));

  let body;
  switch (condition) {
    case "clear":
      body = isDay ? sun : moon;
      break;
    case "partly":
      body = (
        <>
          <g transform="translate(-1 -1) scale(0.75)">{isDay ? sun : moon}</g>
          {smallCloud}
        </>
      );
      break;
    case "fog":
      body = (
        <g className="icon-cloud">
          <line x1="4" y1="9" x2="20" y2="9" />
          <line x1="6" y1="13" x2="18" y2="13" />
          <line x1="4" y1="17" x2="20" y2="17" />
        </g>
      );
      break;
    case "drizzle":
      body = (
        <g transform="translate(0 -3)">
          {cloud}
          {drops(2)}
        </g>
      );
      break;
    case "rain":
      body = (
        <g transform="translate(0 -3)">
          {cloud}
          {drops(3)}
        </g>
      );
      break;
    case "snow":
      body = (
        <g transform="translate(0 -3)">
          {cloud}
          {[8, 12, 16].map((x) => (
            <circle key={x} className="icon-snow" cx={x} cy="21.5" r="0.9" />
          ))}
        </g>
      );
      break;
    case "storm":
      body = (
        <g transform="translate(0 -3)">
          {cloud}
          <path className="icon-bolt" d="M12.5 17l-2 3.5h3l-2 3.5" />
        </g>
      );
      break;
    default:
      body = cloud;
  }

  return (
    <svg
      className="weather-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {body}
    </svg>
  );
}
