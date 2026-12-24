import { useState } from "react";
import "./ResearchContact.css";
import profile from "../data/profile.json";
import Reveal from "../components/Reveal";
import { mailtoHref } from "../lib/contact";
import {
  ArrowLeft,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  GithubIcon,
  LinkedinIcon,
  MailIcon,
} from "../components/Icons";

// Contact band for the /research/ page: recruiters, professors, collaborators.
function ResearchContact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = mailtoHref();
    }
  };

  return (
    <section id="contact" className="section band--dark rcontact">
      <div className="container">
        <Reveal className="rcontact__inner">
          <div className="rcontact__copy">
            <span className="kicker">Contact</span>
            <h2 className="display rcontact__title">
              Hiring, or working on a <em>hard problem?</em>
            </h2>
            <p className="lede">
              I&rsquo;m open to machine learning, research and software engineering internships, and
              to research collaborations. Email is the best way to reach me.
            </p>
          </div>

          <div className="rcontact__actions">
            <div className="rcontact__email">
              <a
                href={mailtoHref("Hello from your research page")}
                className="btn btn--solid btn--lg"
              >
                <MailIcon size={18} /> {profile.email}
              </a>
              <button
                type="button"
                className="icon-btn rcontact__copy-btn"
                onClick={copyEmail}
                aria-label="Copy email address"
                title="Copy email address"
              >
                {copied ? <CheckIcon size={17} /> : <CopyIcon size={17} />}
              </button>
              <span className="rcontact__copied" aria-live="polite">
                {copied ? "Copied" : ""}
              </span>
            </div>
            <div className="rcontact__links">
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="btn btn--ghost"
              >
                <LinkedinIcon size={16} /> LinkedIn
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer" className="btn btn--ghost">
                <GithubIcon size={16} /> GitHub
              </a>
              <a href={profile.resume} target="_blank" rel="noreferrer" className="btn btn--ghost">
                <DownloadIcon size={16} /> Résumé
              </a>
            </div>
            <a href="/" className="link-arrow rcontact__home">
              <ArrowLeft size={15} /> Need a website, data tool or AI feature? See the main site
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default ResearchContact;
