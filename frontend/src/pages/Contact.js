import React, { useState } from "react";
import { sendContactMessage } from "../api/api";
import "./Contact.css";

const initial = { name: "", email: "", subject: "", message: "" };

const INFO = [
  { icon: "📍", title: "Visit us", text: "ZNYK Cricket HQ, MG Road, Bengaluru 560001" },
  { icon: "📞", title: "Call us", text: "+91 98765 43210 · Mon–Sat, 9am–7pm" },
  { icon: "✉️", title: "Email us", text: "support@znykcricket.com" },
];

export default function Contact() {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await sendContactMessage(form);
      setStatus("sent");
      setForm(initial);
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="page-enter container contact">
      <div className="section-head">
        <span className="eyebrow">Get in touch</span>
        <h2>We'd love to hear from you</h2>
        <p>Questions about gear, orders or bulk academy kits? Drop us a line.</p>
      </div>

      <div className="contact__grid">
        <div className="contact__info">
          {INFO.map((i) => (
            <div className="contact__info-card glass" key={i.title}>
              <span className="contact__info-icon">{i.icon}</span>
              <div>
                <h4>{i.title}</h4>
                <p>{i.text}</p>
              </div>
            </div>
          ))}
          <div className="contact__map glass">
            <span>🏟️</span>
            <p>Pro shop & net facility open daily</p>
          </div>
        </div>

        <form className="contact__form glass" onSubmit={submit}>
          <div className="field-row">
            <div className="field">
              <label>Name</label>
              <input name="name" value={form.name} onChange={change} required />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={change} required />
            </div>
          </div>
          <div className="field">
            <label>Subject</label>
            <input name="subject" value={form.subject} onChange={change} />
          </div>
          <div className="field">
            <label>Message</label>
            <textarea name="message" rows="5" value={form.message} onChange={change} required />
          </div>

          <button
            className="btn btn-primary btn-block"
            type="submit"
            disabled={status === "sending"}
          >
            {status === "sending" ? "Sending…" : "Send Message →"}
          </button>

          {status === "sent" && (
            <div className="contact__ok">✓ Thanks! We'll get back to you within 24 hours.</div>
          )}
          {status === "error" && (
            <div className="contact__err">Could not send. Please try again later.</div>
          )}
        </form>
      </div>
    </div>
  );
}
