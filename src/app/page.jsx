"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ServiceCard from "@/components/ServiceCard";
import Loading from "@/components/Loading";
import { publicRequest } from "@/lib/api";
import { CATEGORIES, HERO_IMAGE } from "@/lib/constants";

const categoryIcons = ["✂", "✦", "◆", "❀", "◇", "●", "❧"];

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    publicRequest("/api/services")
      .then((data) => {
        if (mounted) setServices(data.services.slice(0, 6));
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <section className="hero" style={{ "--hero-image": `url("${HERO_IMAGE}")` }}>
        <div className="container hero-layout">
          <div className="hero-content">
            <span className="eyebrow">Welcome to BeautyNest</span>
            <h1 className="hero-title">
              <span>Feel beautiful,</span>
              <span className="gradient-text">book beautifully.</span>
            </h1>
            <span className="hero-accent" aria-hidden="true" />
            <p>
              Discover expert salon services, choose a time that suits you and manage every
              appointment in one calm, simple place.
            </p>
            <div className="hero-actions">
              <Link href="/services" className="btn btn-primary">
                Explore Salon Services <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/sign-up" className="btn btn-light">
                Create an Account
              </Link>
            </div>
            <div className="hero-note">Hair · Skin · Wellness</div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <span className="hero-orb hero-orb-one" />
            <span className="hero-orb hero-orb-two" />
            <span className="hero-orb hero-orb-three" />
            <div className="hero-visual-frame" />
            <div className="hero-floating-card">
              <span className="hero-floating-label">BeautyNest Studio</span>
              <strong>Your next look starts here.</strong>
              <span>Thoughtful care, beautifully booked.</span>
            </div>
          </div>
        </div>

        <div className="hero-strip">
          <div className="hero-strip-item">
            <span className="hero-strip-index">01</span>
            <div>
              <strong>Curated services</strong>
              <p>Hand-picked treatments, ready to book.</p>
            </div>
          </div>
          <div className="hero-strip-item">
            <span className="hero-strip-index">02</span>
            <div>
              <strong>Simple booking</strong>
              <p>Pick a date and time that suits you.</p>
            </div>
          </div>
          <div className="hero-strip-item">
            <span className="hero-strip-index">03</span>
            <div>
              <strong>Secure checkout</strong>
              <p>Pay online and keep track of everything.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-featured">
        <div className="container">
          <div className="section-heading reveal">
            <span className="eyebrow">01 / Featured services</span>
            <h2>A little care goes a long way</h2>
            <p>Hand-picked treatments from our salon, ready for you to book.</p>
          </div>

          {loading && <Loading text="Loading featured services..." />}
          {error && <div className="error-state">Unable to load services: {error}</div>}
          {!loading && !error && services.length === 0 && (
            <div className="empty-state">
              No active services yet. Ask the administrator to add services or run the seed script.
            </div>
          )}
          {!loading && !error && services.length > 0 && (
            <div className="service-grid">
              {services.map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-categories">
        <div className="container">
          <div className="section-heading reveal">
            <span className="eyebrow">02 / What we offer</span>
            <h2>Explore by category</h2>
            <p>From a fresh cut to a relaxing massage, find exactly what you need.</p>
          </div>
          <div className="category-grid">
            {CATEGORIES.map((category, index) => (
              <Link
                key={category}
                href={`/services?category=${encodeURIComponent(category)}`}
                className="category-card reveal"
              >
                <span className="category-index">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <div className="category-icon" aria-hidden="true">
                    {categoryIcons[index]}
                  </div>
                  <h3 className="category-title">{category}</h3>
                  <span className="muted category-link-text">Explore services</span>
                </div>
                <span className="category-arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white section-steps">
        <div className="container">
          <div className="section-heading reveal">
            <span className="eyebrow">03 / How it works</span>
            <h2>Your appointment in three simple steps</h2>
          </div>
          <div className="steps-grid">
            <div className="step-card reveal">
              <span className="step-number">01</span>
              <h3>Choose a service</h3>
              <p className="muted">Browse our services and read the details before you decide.</p>
            </div>
            <div className="step-card reveal">
              <span className="step-number">02</span>
              <h3>Request a time</h3>
              <p className="muted">Pick your date and preferred time slot. We will confirm it shortly.</p>
            </div>
            <div className="step-card reveal">
              <span className="step-number">03</span>
              <h3>Pay securely</h3>
              <p className="muted">Once confirmed, pay online with Stripe and keep track of everything.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight section-quote">
        <div className="container">
          <div className="quote-box reveal">
            <span className="eyebrow">Ready when you are</span>
            <p>
              “The right salon visit is more than a service - it is a moment to feel like yourself
              again.”
            </p>
            <Link href="/services" className="btn btn-light">
              Book your moment <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
