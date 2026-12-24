import useInView from "../hooks/useInView";
import { ArrowRight, LeafIcon, SearchIcon } from "./Icons";

// The picture on each case study. "screenshot" is a real screenshot, "chart" uses
// real numbers, and the rest are drawn illustrations (and say so).

function BrowserShot({ visual, title }) {
  return (
    <figure className="wv-browser">
      <div className="wv-browser__window">
        <div className="wv-browser__bar" aria-hidden="true">
          <span />
          <span />
          <span />
          <p>{visual.url}</p>
        </div>
        <img
          src={visual.src}
          alt={`Screenshot of ${title}`}
          loading="lazy"
          width="1200"
          height="750"
        />
      </div>
      <figcaption className="wv-caption">Live site screenshot</figcaption>
    </figure>
  );
}

function LeafScan() {
  return (
    <figure
      className="wv-leaf"
      aria-label="Illustration: the AI finds the leaf, then checks it for disease"
    >
      <div className="wv-leaf__stage" aria-hidden="true">
        <div className="wv-leaf__frame">
          <span className="wv-leaf__corner wv-leaf__corner--tl" />
          <span className="wv-leaf__corner wv-leaf__corner--tr" />
          <span className="wv-leaf__corner wv-leaf__corner--bl" />
          <span className="wv-leaf__corner wv-leaf__corner--br" />
          <LeafIcon size={44} className="wv-leaf__icon" />
          <span className="wv-leaf__scan" />
        </div>
      </div>
      <div className="wv-leaf__rows">
        <div className="wv-row">
          <span>Step 1 · Leaf found</span>
          <strong>99.07%</strong>
          <i style={{ "--w": "99%" }} />
        </div>
        <div className="wv-row">
          <span>Step 2 · Disease identified</span>
          <strong>86.3%</strong>
          <i style={{ "--w": "86%" }} />
        </div>
      </div>
      <figcaption className="wv-caption">Illustration · accuracy on test photos</figcaption>
    </figure>
  );
}

const TILES = ["warm", "brand", "ok", "violet", "sun", "warm"];

function PhotoSearch() {
  return (
    <figure
      className="wv-search"
      aria-label="Illustration: a photo goes in, the closest matching products come out"
    >
      <div className="wv-search__row" aria-hidden="true">
        <span className="wv-search__photo">
          <SearchIcon size={20} />
          Photo
        </span>
        <ArrowRight size={18} className="wv-search__arrow" />
        <span className="wv-search__grid">
          {TILES.map((color, i) => (
            <span
              key={i}
              className={`wv-search__tile ${i === 0 ? "is-match" : ""}`}
              style={{ "--t": `var(--${color})` }}
            />
          ))}
        </span>
      </div>
      <span className="wv-search__badge" aria-hidden="true">
        Top match
      </span>
      <figcaption className="wv-caption">Illustration · searches 52,000 images</figcaption>
    </figure>
  );
}

function BarChart({ visual }) {
  const [ref, inView] = useInView({ threshold: 0.3 });
  const max = Math.max(...visual.bars.map((bar) => bar.value));
  return (
    <figure ref={ref} className={`wv-chart ${inView ? "is-in" : ""}`}>
      <p className="wv-chart__title">Time for 3 reports on 1.89M records ({visual.unit})</p>
      <ul>
        {visual.bars.map((bar, i) => (
          <li key={bar.label} className={bar.best ? "is-best" : ""} style={{ "--i": i }}>
            <span className="wv-chart__label">{bar.label}</span>
            <span className="wv-chart__track">
              <span
                className="wv-chart__bar"
                style={{ "--w": `${Math.max(3, (bar.value / max) * 100)}%` }}
              />
            </span>
            <span className="wv-chart__value">
              {bar.value.toLocaleString("en-US")}
              {visual.unit}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="wv-caption">Real benchmark results · shorter is better</figcaption>
    </figure>
  );
}

function WorkVisual({ visual, title }) {
  switch (visual.type) {
    case "screenshot":
      return <BrowserShot visual={visual} title={title} />;
    case "leaf":
      return <LeafScan />;
    case "search":
      return <PhotoSearch />;
    case "chart":
      return <BarChart visual={visual} />;
    default:
      return null;
  }
}

export default WorkVisual;
