import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import EBoard from './EBoard';
import africa from '../../assets/Africa-image-final.png';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { usePageTitle } from '../../hooks/usePageTitle';

const Home: React.FC = () => {
  usePageTitle();
  const aboutAnim = useScrollAnimation();
  const missionAnim = useScrollAnimation();

  return (
    <div className="home-content">
      {/* ---------- Hero ---------- */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title" className="main-title">
            African Development Group
          </h1>
          <p className="hero-sub">
            A dynamic group of passionate youths dedicated to educating people and creating
            awareness about the ways we can better the African continent.
          </p>
          <div className="hero-actions">
            <Link to="/events" className="btn btn--solid">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="16" rx="3" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </svg>
              See our events
            </Link>
            <Link to="/reels" className="btn btn--ghost">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="4" />
                <path d="M10 9.5v5l4.5-2.5z" />
              </svg>
              Watch reels
            </Link>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <img src={africa} alt="" />
        </div>

        <nav className="hero-tags" aria-label="On this page">
          <a href="#about" className="hero-tag">About us</a>
          <a href="#mission" className="hero-tag">Our mission</a>
          <a href="#eboard" className="hero-tag">E-Board</a>
        </nav>
      </section>

      {/* ---------- About ---------- */}
      <section
        id="about"
        ref={aboutAnim.elementRef}
        className={`about-section story animate-on-scroll slide-up ${aboutAnim.isVisible ? 'is-visible' : ''}`}
      >
        <div className="section-content">
          <div className="text-content">
            <h2 className="section-header about-header">ABOUT US</h2>
            <p className="section-text">
              ADG is a dynamic group of passionate youths dedicated to educating people and
              creating awareness about the various ways we can adopt to better the African continent.
              Founded in 2016, we believe that meaningful change begins with education and informed
              action. Our organization serves as a platform for young voices committed to addressing
              the political and socioeconomic challenges facing Africa today. Through engaging discussions,
              educational initiatives, and community outreach, we work to empower individuals with the
              knowledge and tools necessary to contribute to positive transformation across the continent.
              We are not afraid to call out corruption and advocate for transparency, accountability,
              and good governance in all sectors of society.
            </p>
          </div>
          <div className="image-container">
            <img
              src="https://images.pexels.com/photos/4715519/pexels-photo-4715519.jpeg"
              alt="African youth"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* ---------- Mission ---------- */}
      <section
        id="mission"
        ref={missionAnim.elementRef}
        className={`mission-section story animate-on-scroll slide-up ${missionAnim.isVisible ? 'is-visible' : ''}`}
      >
        <div className="section-content">
          <div className="image-container">
            <img
              src="https://media.istockphoto.com/id/537311780/photo/unity-of-indian-children-asia.jpg?b=1&s=612x612&w=0&k=20&c=a_G_fs077szgwZCc8LWScf6rw0ozuJVJgfDP1M5b2MQ="
              alt="Community gathering"
              loading="lazy"
            />
          </div>
          <div className="text-content">
            <h2 className="section-header mission-header">OUR MISSION</h2>
            <p className="section-text">
              To empower and educate young people about Africa's potential while fostering critical
              thinking and active citizenship. We strive to create a generation of informed leaders
              who are equipped with the knowledge, passion, and determination to drive sustainable
              development across the African continent. Through educational programs, awareness campaigns,
              and advocacy initiatives, we aim to bridge the gap between knowledge and action, inspiring
              youth to become catalysts for positive change in their communities and beyond. Our mission
              is to cultivate a culture of transparency, accountability, and ethical leadership that will
              shape Africa's future.
            </p>
          </div>
        </div>
      </section>

      <EBoard />
    </div>
  );
};

export default Home;
