import "./Testimonials.css";
import testimonials from "../data/testimonials.json";
import Reveal from "../components/Reveal";
import SectionIntro from "../components/SectionIntro";

// Hidden until data/testimonials.json has real quotes. Add entries like:
// { "quote": "…", "name": "Priya R.", "role": "Owner, Example Bakery", "photo": "/images/people/priya.jpg" }
// Only use real words from real people, with their permission.
function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="section band--tint">
      <div className="container">
        <SectionIntro
          center
          kicker="Kind words"
          title={
            <>
              What people <em>say</em>
            </>
          }
        />
        <div className="quotes">
          {testimonials.map((item, i) => (
            <Reveal as="figure" key={item.name} className="quote" delay={i * 100}>
              <blockquote>&ldquo;{item.quote}&rdquo;</blockquote>
              <figcaption>
                {item.photo ? (
                  <img src={item.photo} alt="" width="44" height="44" />
                ) : (
                  <span className="quote__initial">{item.name.charAt(0)}</span>
                )}
                <span>
                  <strong>{item.name}</strong>
                  {item.role}
                </span>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
