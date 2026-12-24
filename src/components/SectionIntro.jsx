import Reveal from "./Reveal";

// Home-page section opener: small pill, big title, one short paragraph.
function SectionIntro({ kicker, title, intro, center = false, children }) {
  return (
    <Reveal className={`section-intro ${center ? "section-intro--center" : ""}`}>
      <span className="kicker">{kicker}</span>
      <h2 className="display">{title}</h2>
      {intro && <p className="lede">{intro}</p>}
      {children}
    </Reveal>
  );
}

export default SectionIntro;
