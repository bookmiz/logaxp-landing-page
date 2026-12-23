"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { api } from "@/logaxp/lib/api/apiClient";
import { OFFICES } from "@/logaxp/config/offices";
import { ArrowUpRight, CheckCircle2, Loader2, Mail, MapPin, Send } from "lucide-react";
import s from "../home.module.css";
import c from "./contact.module.css";

type FormState = {
  name: string;
  email: string;
  company: string;
  teamSize: string;
  interest: string;
  message: string;
};

const initialForm: FormState = {
  name: "",
  email: "",
  company: "",
  teamSize: "51-200",
  interest: "Custom software project",
  message: "",
};

export default function Enquiry({brief, demo}: {brief: string; demo: boolean}) {
  const [form, setForm] = useState<FormState>({ ...initialForm, message: brief, interest: demo ? "Product demonstration" : initialForm.interest });
  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");

  const requestId = useRef<string | null>(null);
  const submitting = useRef(false);
  const [error, setError] = useState("");

  const canSubmit =
    form.name.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) &&
    form.company.trim().length >= 2 &&
    form.message.trim().length >= 10;

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "submitting") return;
    if (!canSubmit) {
      setError("Check your email, enter at least two characters for name and company, and write at least ten characters in your message.");
      return;
    }

    if (submitting.current) return;
    submitting.current = true;
    requestId.current ??= crypto.randomUUID();
    setStatus("submitting"); setError("");
    try {
      await api.post("/sales-enquiries", { ...form, id: requestId.current }, { timeout: 15000 });
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError("We could not confirm receipt. Your details are still here. Please retry, or email sales@logaxp.com. Retrying will not create a duplicate enquiry.");
    } finally { submitting.current = false; }
  }

  return (
    <main className={c.contact}>
      <section className={s.wrap}>
        <div className={c.intro}>
          <p className={s.eyebrow}>Contact LogaXP</p>
          <h1>Let’s talk<br/><em>ideas</em><span>.</span></h1>
          <p>Tell us what you’re building or which product you’d like to try. We’ll help you figure out the next step.</p>
          <a href="mailto:sales@logaxp.com"><Mail size={21}/>sales@logaxp.com <ArrowUpRight size={18}/></a>
          <svg className={c.flight} viewBox="0 0 480 165" fill="none" aria-hidden="true">
            <path d="M5 130C150 178 220 29 153 44S158 191 358 63" stroke="#82937c" strokeWidth="1.6" strokeDasharray="5 7"/>
            <g>
              <path d="M309 44L458 7 394 123 373 79 340 101 344 68Z" fill="#acf029"/>
              <path d="M344 68L458 7 366 78 340 101Z" fill="#598d05"/>
              <path d="M366 78L458 7 394 123Z" fill="#92d915"/>
              <path d="M340 101L366 78 373 89Z" fill="#355600"/>
            </g>
          </svg>
        </div>
        <div className={c.card}>
          {status === "sent" ? (
            <div className={c.sent} role="status">
              <CheckCircle2 size={54}/>
              <h2>Message received<span>.</span></h2>
              <p>Thanks, {form.name.trim().split(" ")[0]}. Our team will reply to {form.email}.</p>
              <button type="button" className={s.secondary}
                onClick={() => { requestId.current = null; setForm(initialForm); setStatus("idle"); }}>
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} aria-label="Contact sales">
              <h2>Send a message<span>.</span></h2>
              <fieldset disabled={status === "submitting"}>
                <div className={c.pair}>
                  <Field label="Full name" required>
                    <input
                      value={form.name}
                      onChange={(event) => setField("name", event.target.value)}
                      autoComplete="name" minLength={2} placeholder="Your name"
                      required
                    />
                  </Field>

                  <Field label="Work email" required>
                    <input
                      type="email" autoComplete="email"
                      value={form.email}
                      onChange={(event) => setField("email", event.target.value)}
                      placeholder="you@company.com"
                      required
                    />
                  </Field>
                </div>

                <Field label="Company" required>
                  <input
                    value={form.company}
                    onChange={(event) => setField("company", event.target.value)}
                    autoComplete="organization" minLength={2} placeholder="Company name"
                    required
                  />
                </Field>

                <div className={c.pair}>
                  <Field label="Team size">
                    <select
                      value={form.teamSize}
                      onChange={(event) =>
                        setField("teamSize", event.target.value)
                      }
                    >
                      <option>1-10</option>
                      <option>11-50</option>
                      <option>51-200</option>
                      <option>201-1000</option>
                      <option>1000+</option>
                    </select>
                  </Field>

                  <Field label="Interest">
                    <select
                      value={form.interest}
                      onChange={(event) =>
                        setField("interest", event.target.value)
                      }
                    >
                      <option>Custom software project</option><option>Product demonstration</option><option>HR Suite</option>
                      <option>Employee records</option>
                      <option>Approvals and workflows</option>
                      <option>Leave and attendance</option>
                      <option>Training and onboarding</option>
                      <option>Multi-location rollout</option>
                    </select>
                  </Field>
                </div>

                <Field label="Message" required>
                  <textarea
                    value={form.message}
                    onChange={(event) => setField("message", event.target.value)}
                    placeholder="What would you like to do? Include at least 10 characters."
                    rows={4} minLength={10}
                    required
                  />
                </Field>

              </fieldset>
              {error && <p role="alert">{error}</p>}
              <button type="submit" className={c.send} disabled={status === "submitting"}>
                {status === "submitting" ? <>Sending <Loader2 className="animate-spin" size={18}/></> : <>Send enquiry <Send size={17}/></>}
              </button>
              <p className={c.privacy}>
                We use these details to respond to your enquiry. Read our <Link href="/privacy" className="underline">Privacy notice</Link>.
              </p>
            </form>
          )}
        </div>
      </section>
      <section className={s.wrap} aria-label="Other ways to connect">
        {OFFICES.map(office=><div key={office.name}>
          <h2><MapPin size={20}/>{office.name}</h2>
          <address>{office.lines.map(line=><div key={line}>{line}</div>)}</address>
        </div>)}
        <div><h2>Need help?</h2><p>Get support for an existing product.</p>
          <a href="mailto:support@logaxp.com">support@logaxp.com <ArrowUpRight size={16}/></a>
        </div>
        <div><h2>Getting started</h2>
          <Link href="/hr">Explore HR Suite <ArrowUpRight size={16}/></Link>
          <Link href="/admin/signup">Create a workspace <ArrowUpRight size={16}/></Link>
        </div>
      </section>
    </main>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label>
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      {children}
    </label>
  );
}
