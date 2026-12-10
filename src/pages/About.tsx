
import { Link } from "react-router-dom";
import {
  HeartHandshake,
  ShieldCheck,
  Eye,
  Target,
  Users,
  GraduationCap,
  HeartPulse,
  HandHeart,
  Building2,
  ArrowRight,
  Blocks,
  FileCheck,
  ChartNoAxesCombined,
} from "lucide-react";

function About() {
  return (
    <main className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-eyebrow">
            <span className="about-status-dot" />
            TRANSPARENCY BY DESIGN
          </span>

          <h1>
            Every donation
            <br />
            deserves an <span>explanation.</span>
          </h1>

          <p>
            TrustFund is built around a simple belief: helping others should
            come with transparency, accountability, and trust.
          </p>

          <div className="about-hero-actions">
            <Link to="/campaigns" className="about-primary-btn">
              Explore Campaigns <ArrowRight size={18} />
            </Link>

            <a href="#our-approach" className="about-secondary-btn">
              Discover Our Approach
            </a>
          </div>
        </div>

        <div className="about-hero-visual">
          <div className="about-orbit orbit-one" />
          <div className="about-orbit orbit-two" />
          <div className="about-orbit orbit-three" />

          <div className="about-center-icon">
            <HeartHandshake size={64} />
          </div>

          <div className="about-floating-card about-card-top">
            <ShieldCheck size={20} />
            <span>Accountability</span>
          </div>

          <div className="about-floating-card about-card-bottom">
            <Eye size={20} />
            <span>Transparency</span>
          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="about-purpose" id="our-approach">
        <div className="about-section-heading">
          <span className="about-eyebrow">WHY TRUSTFUND EXISTS</span>
          <h2>Technology with a <span>human purpose.</span></h2>
          <p>
            We want to make it easier for people who need support to reach
            those who are willing to help.
          </p>
        </div>

        <div className="about-purpose-grid">
          <article className="about-purpose-card">
            <div className="about-icon-box">
              <Target size={27} />
            </div>
            <h3>Our Mission</h3>
            <p>
              To connect individuals, families, communities, and organizations
              with people willing to support meaningful causes through a
              transparent fundraising platform.
            </p>
          </article>

          <article className="about-purpose-card">
            <div className="about-icon-box">
              <Eye size={27} />
            </div>
            <h3>Our Vision</h3>
            <p>
              A world where people can contribute with confidence, fundraisers
              can request help with dignity, and every contribution has a
              clearly communicated purpose.
            </p>
          </article>
        </div>
      </section>

      {/* Our Approach */}
      <section className="about-approach">
        <div className="about-section-heading">
          <span className="about-eyebrow">OUR APPROACH</span>
          <h2>Building trust into <span>every step.</span></h2>
          <p>
            TrustFund is designed with accountability in mind, from fundraiser
            applications to campaign updates.
          </p>
        </div>

        <div className="about-feature-grid">
          <article className="about-feature-card">
            <ShieldCheck size={30} />
            <h3>Fundraiser Verification</h3>
            <p>
              Campaign applications can be reviewed using relevant identity,
              supporting documents, and campaign information before approval.
            </p>
          </article>

          <article className="about-feature-card">
            <FileCheck size={30} />
            <h3>Financial Transparency</h3>
            <p>
              Campaign goals, intended use of funds, and donation information
              are designed to be clearly presented.
            </p>
          </article>

          <article className="about-feature-card">
            <ChartNoAxesCombined size={30} />
            <h3>Progress Reporting</h3>
            <p>
              Fundraisers can provide updates and supporting evidence to help
              donors understand how campaigns are progressing.
            </p>
          </article>

          <article className="about-feature-card">
            <Blocks size={30} />
            <h3>Blockchain Technology</h3>
            <p>
              Blockchain integration is part of our development direction,
              with the goal of supporting transparent and independently
              verifiable donation records.
            </p>
          </article>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="about-community">
        <div className="about-section-heading">
          <span className="about-eyebrow">WHO WE SERVE</span>
          <h2>Support for causes that <span>matter.</span></h2>
        </div>

        <div className="about-community-grid">
          <article className="about-community-card">
            <HeartPulse size={29} />
            <h3>Medical Assistance</h3>
            <p>
              Helping individuals seeking support for medical treatment,
              surgery, and essential healthcare needs.
            </p>
          </article>

          <article className="about-community-card">
            <HandHeart size={29} />
            <h3>Families in Need</h3>
            <p>
              Supporting families experiencing financial hardship and
              unexpected emergencies.
            </p>
          </article>

          <article className="about-community-card">
            <GraduationCap size={29} />
            <h3>Education</h3>
            <p>
              Supporting educational opportunities, learning resources, and
              school development initiatives.
            </p>
          </article>

          <article className="about-community-card">
            <Building2 size={29} />
            <h3>Community Projects</h3>
            <p>
              Helping communities work towards better facilities, clean water,
              and essential development.
            </p>
          </article>
        </div>
      </section>

      {/* Closing Section */}
      <section className="about-closing">
        <Users size={35} />
        <h2>Every contribution can make a difference.</h2>
        <p>
          Explore campaigns and become part of a community built around
          meaningful support and greater transparency.
        </p>
        <Link to="/campaigns" className="about-primary-btn">
          Make a Difference <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
}

export default About;
