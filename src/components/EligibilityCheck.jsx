import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, RotateCcw } from "lucide-react";

const CRITERIA = [
  { id: "age", label: "I am between 18 and 65 years old" },
  { id: "weight", label: "I weigh at least 50 kg" },
  { id: "interval", label: "At least 90 days have passed since my last whole-blood donation" },
  { id: "health", label: "I feel healthy and fever-free today" },
];

const WAIT_DAYS = 90;

// Parses a "YYYY-MM-DD" value as a local calendar date (avoids UTC shifts).
const parseLocalDate = (value) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const todayIso = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// Interactive pre-check for the eligibility rules the registration form
// enforces: four yes/no criteria with instant feedback and a direct CTA,
// keyboard-first and screen-reader labeled (#176).
export default function EligibilityCheck() {
  const [checked, setChecked] = useState({});
  const [lastDonation, setLastDonation] = useState("");

  const yesCount = CRITERIA.filter((c) => checked[c.id]).length;
  const allYes = yesCount === CRITERIA.length;
  const started = yesCount > 0;

  let nextEligible = null;
  let eligibleToday = false;
  if (lastDonation) {
    const last = parseLocalDate(lastDonation);
    nextEligible = new Date(last.getFullYear(), last.getMonth(), last.getDate() + WAIT_DAYS);
    const now = new Date();
    eligibleToday = nextEligible <= new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  const nextEligibleLabel = nextEligible?.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const toggle = (id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  const reset = () => {
    setChecked({});
    setLastDonation("");
  };

  return (
    <div className="eligibility-check">
      <div className="eligibility-progress" aria-hidden="true">
        {CRITERIA.map((c) => (
          <span key={c.id} className={`eligibility-dot ${checked[c.id] ? "done" : ""}`} />
        ))}
      </div>

      <fieldset className="eligibility-list">
        <legend>Check what applies to you today</legend>
        {CRITERIA.map((c) => {
          const yes = checked[c.id] === true;
          return (
            <label key={c.id} className={`eligibility-item ${yes ? "yes" : ""}`}>
              <input
                type="checkbox"
                checked={yes}
                onChange={() => toggle(c.id)}
              />
              {yes ? <CheckCircle2 size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}
              <span>{c.label}</span>
            </label>
          );
        })}
      </fieldset>

      <div className="eligibility-date">
        <label htmlFor="eligibility-last-donation">When did you last donate whole blood?</label>
        <input
          id="eligibility-last-donation"
          type="date"
          max={todayIso()}
          value={lastDonation}
          onChange={(e) => setLastDonation(e.target.value)}
        />
        {nextEligible && (
          <p className="eligibility-next" role="status" aria-live="polite">
            {eligibleToday
              ? "Based on this date, you are already eligible to donate today."
              : `Your Next Eligible Date is ${nextEligibleLabel}.`}
          </p>
        )}
      </div>

      <div className="eligibility-result" role="status" aria-live="polite">
        {!started && (
          <p className="eligibility-note">
            Tick the statements above — your result updates as you go.
          </p>
        )}
        {started && !allYes && (
          <p className="eligibility-note">
            Some boxes are still unticked. If one does not apply to you today — for example, fewer than 90 days since
            your last whole-blood donation — wait until it does, then come back.
          </p>
        )}
        {allYes && (
          <div className="eligibility-success">
            <p><strong>You look eligible to donate!</strong> The registration form asks the same questions with your
              details — it takes about a minute.</p>
            <Link to="/become-donor" className="btn btn-primary">Become a Donor</Link>
          </div>
        )}
      </div>

      <button
        type="button"
        className="btn btn-ghost eligibility-reset"
        onClick={reset}
        disabled={!started && !lastDonation}
      >
        <RotateCcw size={14} aria-hidden="true" />
        Reset
      </button>
    </div>
  );
}
