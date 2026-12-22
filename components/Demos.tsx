"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { services } from "./catalog";
const options = [
  "Slimming",
  "Skin",
  "Laser",
  "Hair",
  "Ayurveda",
  "Physiotherapy",
];
const sample = ["Sample Visitor", "0000000000", "", ""];
const labels = ["Name", "Contact number", "Service type", "Message (optional)"];
const choices = [
  [sample[0]],
  ["0000000000", "000 (invalid sample)"],
  options,
  [
    "I’d like to explore this service.",
    "Please explain the consultation process.",
  ],
];
const prompts = [
  "Choose a sample name",
  "Choose a sample number",
  "Select services",
  "No message",
];
const messages = [
  "Choose a sample name",
  "Use the sample contact number 0000000000",
  "Choose a service",
  "",
];
export function Consult() {
  const [values, set] = useState(["", "", "", ""]);
  const [phase, status] = useState("idle");
  const [checked, check] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    function init() {
      const id = location.hash.slice(9),
        name = services.find((s) => s.id === id)?.label;
      window.clearTimeout(timer.current);
      status("idle");
      check(false);
      set(["", "", name || "", ""]);
    }
    init();
    window.addEventListener("hashchange", init);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("hashchange", init);
    };
  }, []);
  const errors = [
    values[0] !== sample[0],
    values[1] !== sample[1],
    !options.includes(values[2]),
    false,
  ];
  function submit() {
    check(true);
    const i = errors.indexOf(true);
    if (i >= 0) {
      document.getElementById("field" + i)?.focus();
      return;
    }
    status("checking");
    timer.current = window.setTimeout(() => status("done"), 700);
  }
  return (
    <section className="consult" id="consult">
      {services.map((p) => (
        <span key={p.id} id={"consult-" + p.id} className="target" />
      ))}
      <div className="wrap block split">
        <div>
          <span className="eyebrow">Consultation preview</span>
          <h2>
            Doctor <em>consultation</em>
          </h2>
          <p>Demo only. Use the sample details. Nothing is sent or booked.</p>
          <small>
            The original free consultation offer has not been confirmed.
          </small>
        </div>
        <MotionConfig reducedMotion="user">
          <div
            role="group"
            aria-label="Consultation demonstration"
            className="form"
          >
            <button
              className="sample"
              onClick={() => {
                set([sample[0], sample[1], values[2] || options[0], values[3]]);
                status("idle");
              }}
              disabled={phase === "checking"}
            >
              Use sample details
            </button>
            {labels.map((label, i) => (
              <div className="field" key={label}>
                <label htmlFor={"field" + i}>{label}</label>
                <select
                  name={"sample-" + i}
                  id={"field" + i}
                  autoComplete="off"
                  aria-required={i !== 3}
                  aria-invalid={checked && errors[i]}
                  aria-describedby={
                    checked && errors[i] ? "err" + i : undefined
                  }
                  disabled={phase === "checking"}
                  value={values[i]}
                  onChange={(e) => {
                    set(values.map((v, j) => (i === j ? e.target.value : v)));
                    status("idle");
                  }}
                >
                  <option value="">{prompts[i]}</option>
                  {choices[i].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
                {checked && errors[i] && (
                  <small id={"err" + i}>{messages[i]}</small>
                )}
              </div>
            ))}
            <div className="actions">
              <motion.button
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", duration: 0.28, bounce: 0.15 }}
                className="pill"
                disabled={phase === "checking"}
                onClick={submit}
              >
                Preview consultation <ArrowRight size={17} />
              </motion.button>
              <button
                onClick={() => {
                  window.clearTimeout(timer.current);
                  set(["", "", "", ""]);
                  check(false);
                  status("idle");
                }}
              >
                Reset
              </button>
            </div>
            <div role="status" data-phase={phase}>
              {phase === "checking"
                ? "Checking sample…"
                : phase === "done"
                  ? "Demo complete. Nothing was sent. No appointment was booked."
                  : ""}
            </div>
          </div>
        </MotionConfig>
      </div>
    </section>
  );
}
export function Review() {
  const [service, set] = useState("Slimming"),
    [preview, show] = useState(false);
  return (
    <div className="form">
      <span className="eyebrow">Submit review · Demo</span>
      <p>
        No reviews are available for display. You can preview the service and
        city selection without publishing anything.
      </p>
      <label>
        Service
        <select
          value={service}
          onChange={(e) => {
            set(e.target.value);
            show(false);
          }}
        >
          {services.map((p) => (
            <option key={p.id}>{p.label}</option>
          ))}
        </select>
      </label>
      <label>
        City
        <select>
          <option>Hyderabad</option>
        </select>
      </label>
      <button className="pill" onClick={() => show(!preview)}>
        {preview ? "Close preview" : "Preview review"}
      </button>
      <div role="status">
        {preview ? service + " · Hyderabad — Nothing was published." : ""}
      </div>
    </div>
  );
}
export function Payment() {
  const [preview, show] = useState(false);
  return (
    <div className="form">
      <span className="eyebrow">Payment demo</span>
      <p>Sample fields only. No money will move.</p>
      <dl>
        {["Name", "Email", "Mobile", "Amount"].map((x) => (
          <div className="row" key={x}>
            <dt>{x}</dt>
            <dd>—</dd>
          </div>
        ))}
      </dl>
      <button className="pill" onClick={() => show(!preview)}>
        {preview ? "Close preview" : "Preview payment"}
      </button>
      <div role="status">
        {preview ? "Preview only. No transaction was made." : ""}
      </div>
    </div>
  );
}
