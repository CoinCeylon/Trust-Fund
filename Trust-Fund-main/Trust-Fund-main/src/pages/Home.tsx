
import {
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  Globe,
} from "lucide-react";

import { Link } from "react-router-dom";
import { campaigns } from "../data/campaigns";

function Home() {
  // Display the first three campaigns as featured campaigns.
  const featuredCampaigns = campaigns.slice(0, 3);

  return (
    <main>
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="hero-live-dot"></span>
            BLOCKCHAIN-POWERED GIVING
          </div>

          <h1>
            Every donation deserves{" "}
            <span>transparency.</span>
          </h1>

          <p>
            Make a difference with confidence. Support meaningful
            causes and experience a new level of transparency in
            charitable giving.
          </p>

          <div className="hero-actions">
            <Link to="/campaigns" className="primary-button">
              Explore Campaigns <ArrowRight size={18} />
            </Link>

            <Link to="/verify" className="hero-secondary-link">
              <ShieldCheck size={18} />
              Verify Donations
            </Link>
          </div>

          <div className="hero-trust-note">
            <ShieldCheck size={17} />
            Built for transparent and accountable giving
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-visual-glow"></div>

          <div className="hero-network">
            <div className="network-ring ring-one"></div>
            <div className="network-ring ring-two"></div>

            <div className="network-line line-one"></div>
            <div className="network-line line-two"></div>
            <div className="network-line line-three"></div>

            <div className="network-node node-one"></div>
            <div className="network-node node-two"></div>
            <div className="network-node node-three"></div>
            <div className="network-node node-four"></div>

            <div className="network-center">
              <HeartHandshake size={48} />
              <span>TRUST</span>
            </div>
          </div>

          <div className="hero-floating-card card-top">
            <Globe size={20} />
            <div>
              <strong>Global Impact</strong>
              <span>Giving without borders</span>
            </div>
          </div>

          <div className="hero-floating-card card-bottom">
            <ShieldCheck size={20} />
            <div>
              <strong>Transparent Giving</strong>
              <span>Designed for accountability</span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features">
        <div>
          <ShieldCheck size={32} />
          <h3>Secure Donations</h3>
          <p>
            Designed with secure and transparent transactions in mind.
          </p>
        </div>

        <div>
          <HeartHandshake size={32} />
          <h3>Meaningful Impact</h3>
          <p>
            Support causes that make a difference in people's lives.
          </p>
        </div>

        <div>
          <Globe size={32} />
          <h3>Blockchain Transparency</h3>
          <p>
            Verify donation records through blockchain integration.
          </p>
        </div>
      </section>

      {/* FEATURED CAMPAIGNS */}
      <section className="campaign-section">
        <div className="section-heading">
          <div>
            <span className="tag">MAKE A DIFFERENCE</span>
            <h2>Featured Campaigns</h2>
            <p>Discover causes that deserve your support.</p>
          </div>

          <Link to="/campaigns" className="view-link">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        <div className="campaign-grid">
          {featuredCampaigns.map((campaign) => {
            const percentage = Math.min(
              Math.round(
                (campaign.raised / campaign.target) * 100
              ),
              100
            );

            return (
              <article className="campaign-card" key={campaign.id}>
                <img
                  src={campaign.image}
                  alt={campaign.title}
                />

                <div className="campaign-info">
                  <span className="category">
                    {campaign.category}
                  </span>

                  <h3>{campaign.title}</h3>

                  <p>{campaign.description}</p>

                  <div className="progress-info">
                    <strong>
                      Rs. {campaign.raised.toLocaleString()}
                    </strong>

                    <span>{percentage}%</span>
                  </div>

                  <div className="progress-bar">
                    <div
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <p className="target">
                    Goal: Rs. {campaign.target.toLocaleString()}
                  </p>

                  <Link
                    to={`/campaigns/${campaign.id}`}
                    className="donate-link"
                  >
                    Support this campaign
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default Home;
