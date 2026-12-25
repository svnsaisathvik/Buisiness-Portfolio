import { useEffect, useState } from "react";
import useInView from "../hooks/useInView";

// Splits "AIR 2436" / "0.9137" / "99.07%" / "7×" into prefix, number and suffix.
function parse(value) {
  const match = String(value).match(/^([^\d]*)(\d[\d,]*\.?\d*)(.*)$/);
  if (!match) return null;
  const [, prefix, raw, suffix] = match;
  const number = parseFloat(raw.replace(/,/g, ""));
  const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
  return { prefix, number, suffix, decimals, comma: raw.includes(",") };
}

const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

// Counts a number up from 0 the first time it scrolls into view.
function CountUp({ value, duration = 1600, className = "" }) {
  const parsed = parse(value);
  const [ref, inView] = useInView({ threshold: 0.4 });
  // start at the real value, so the pre-rendered HTML (and anyone without JS) reads it;
  // the count-up from 0 starts when it scrolls into view
  const [current, setCurrent] = useState(parsed ? parsed.number : 0);

  useEffect(() => {
    if (!inView || !parsed) return;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setCurrent(parsed.number * easeOutExpo(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, duration]);

  if (!parsed) {
    return (
      <span ref={ref} className={className}>
        {value}
      </span>
    );
  }

  const formatted = parsed.comma
    ? Math.round(current).toLocaleString("en-US")
    : current.toFixed(parsed.decimals);

  return (
    <span ref={ref} className={className} aria-label={String(value)}>
      <span aria-hidden="true">
        {parsed.prefix}
        {formatted}
        {parsed.suffix}
      </span>
    </span>
  );
}

export default CountUp;
