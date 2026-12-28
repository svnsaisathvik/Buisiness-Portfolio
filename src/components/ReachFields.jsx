import { CheckIcon } from "./Icons";

// "How should I reply?" chips: pick one way (see lib/reachWays.js)
export function WayPicker({ legend, ways, value, onChange }) {
  return (
    <fieldset className="field">
      <legend className="field__label">{legend}</legend>
      <div className="topics" role="radiogroup" aria-label={legend}>
        {Object.keys(ways).map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={value === option}
            className={`topic ${value === option ? "is-on" : ""}`}
            onClick={() => onChange(option)}
          >
            {value === option && <CheckIcon size={13} />}
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// the one detail the picked way needs: a phone number, an email, or "where?"
export function ReachInput({ way, value, onChange }) {
  return (
    <label className="field">
      <span className="field__label">{way.label}</span>
      <input
        key={way.name}
        name={way.name}
        type={way.type}
        inputMode={way.inputMode}
        autoComplete={way.autoComplete}
        pattern={way.pattern}
        title={way.title}
        value={value}
        onChange={onChange}
        placeholder={way.placeholder}
        required
      />
    </label>
  );
}
