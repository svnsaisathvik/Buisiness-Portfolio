import Reveal from "./Reveal";

// The header every section shares:
//   LABEL // 02 ——— KICKER
//   Big serif title            (optional meta on the right)
function SectionHeader({ label, index, kicker, title, meta }) {
  return (
    <div className="section-head">
      <Reveal>
        <p className="eyebrow">
          <span>{`${label} // ${index}`}</span>
          <span className="eyebrow__rule" />
          <span>{kicker}</span>
        </p>
        <h2 className="display">{title}</h2>
      </Reveal>
      {meta && (
        <Reveal className="section-head__meta" delay={150}>
          {meta}
        </Reveal>
      )}
    </div>
  );
}

export default SectionHeader;
