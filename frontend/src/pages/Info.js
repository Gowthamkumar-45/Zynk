import React from "react";
import "./Info.css";

const CONTENT = {
  faq: {
    title: "Frequently Asked Questions",
    eyebrow: "Help centre",
    blocks: [
      ["How long does delivery take?", "Most orders ship within 24 hours and arrive in 3–5 business days across India. You'll get a tracking link by email."],
      ["Do you offer free shipping?", "Yes — shipping is free on every order above ₹1,499. Below that, a flat ₹99 applies."],
      ["Can I return a product?", "Absolutely. We offer 7-day easy returns on unused gear in original packaging. Start a return from your account."],
      ["Are the bats knocked in?", "Our premium bats come lightly pressed. We recommend 4–6 hours of knocking-in before match use."],
      ["Do you ship internationally?", "We currently ship across India, with select international shipping to the UK, UAE and USA on request."],
    ],
  },
  shipping: {
    title: "Shipping & Delivery",
    eyebrow: "Logistics",
    blocks: [
      ["Dispatch time", "Orders placed before 4 PM IST are dispatched the same day. Others go out the next working day."],
      ["Delivery estimate", "Metro cities: 2–3 days. Rest of India: 3–5 days. Remote pin codes may take a little longer."],
      ["Shipping charges", "FREE over ₹1,499. A flat ₹99 applies to smaller orders. No hidden fees at checkout."],
      ["Tracking", "Every order ships with a tracking link. You can also use our Track Order page with your order ID + email."],
      ["Packaging", "Bats and protective gear are bubble-wrapped and boxed to arrive in perfect, match-ready condition."],
    ],
  },
  warranty: {
    title: "Cricket Bat Warranty",
    eyebrow: "Peace of mind",
    blocks: [
      ["What's covered", "All ZNYK bats carry a 2-year warranty against manufacturing defects in the willow and handle splice."],
      ["What's not covered", "Normal surface cracks, toe damage from yorkers, water damage, or use against non-leather/synthetic balls."],
      ["Knock-in requirement", "Warranty applies only to bats that were properly knocked in and used with a quality leather ball."],
      ["How to claim", "Email support@znykcricket.com with your order ID and clear photos. We'll assess and replace or repair eligible bats."],
    ],
  },
  privacy: {
    title: "Privacy Policy",
    eyebrow: "Your data",
    blocks: [
      ["What we collect", "Only what we need to fulfil your order: name, contact details, shipping address and order history."],
      ["How we use it", "To process orders, provide support and (if you opt in) send offers. We never sell your data."],
      ["Payments", "Payments are handled by the payment gateway. We do not store your card or UPI details on our servers."],
      ["Your rights", "You can request a copy or deletion of your data anytime by emailing support@znykcricket.com."],
    ],
  },
};

export default function Info({ page }) {
  const data = CONTENT[page] || CONTENT.faq;
  return (
    <div className="page-enter container info">
      <div className="info__head">
        <span className="eyebrow">{data.eyebrow}</span>
        <h1>{data.title}</h1>
      </div>
      <div className="info__list">
        {data.blocks.map(([q, a]) => (
          <div className="info__item glass" key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
