import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Users,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { campaigns } from "../data/campaigns";

function CampaignDetails() {
  const { id } = useParams();

  const campaign = campaigns.find(
    (item) => item.id === Number(id)
  );

  if (!campaign) {
    return (
      <div className="not-found">
        <h2>Campaign Not Found</h2>
        <p>We couldn't find the campaign you're looking for.</p>
        <Link to="/campaigns">Back to Campaigns</Link>
      </div>
    );
  }

  const percentage = Math.min(
    Math.round((campaign.raised / campaign.target) * 100),
    100
  );

  const remaining = Math.max(
    campaign.target - campaign.raised,
    0
  );

  return (
    <main className="details-page">

      <Link to="/campaigns" className="back-link">
        <ArrowLeft size={18} />
        Back to Campaigns
      </Link>

      <div className="details-layout">

        <section className="details-main">

          <img
            src={campaign.image}
            alt={campaign.title}
            className="details-image"
          />

          <span className="category">
            {campaign.category}
          </span>

          <h1>{campaign.title}</h1>

          <p className="details-description">
            {campaign.description}
          </p>

          <div className="organizer">
            <ShieldCheck size={22} />

            <div>
              <span>Organized by</span>
              <strong>{campaign.organizer}</strong>
            </div>
          </div>

          <div className="campaign-story">
            <h2>About this Campaign</h2>

            <p>{campaign.story}</p>

            <div className="location">
              <MapPin size={18} />
              {campaign.location}
            </div>
          </div>

        </section>

        <aside className="donation-panel">

          <span className="tag">CAMPAIGN PROGRESS</span>

          <h2>
            Rs. {campaign.raised.toLocaleString()}
          </h2>

          <p className="raised-label">
            raised of Rs. {campaign.target.toLocaleString()}
          </p>

          <div className="progress-bar">
            <div
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="percentage">
            <strong>{percentage}%</strong>
            <span>Funded</span>
          </div>

          <div className="donation-stats">

            <div>
              <Users size={20} />
              <strong>{campaign.supporters}</strong>
              <span>Supporters</span>
            </div>

            <div>
              <Heart size={20} />
              <strong>
                Rs. {remaining.toLocaleString()}
              </strong>
              <span>Remaining</span>
            </div>

          </div>

          <Link
            to={`/donate/${campaign.id}`}
            className="donate-now-button"
          >
            Donate Now <Heart size={18} />
          </Link>

          <p className="trust-message">
            <ShieldCheck size={16} />
            Transparent donation tracking
          </p>

        </aside>

      </div>

    </main>
  );
}

export default CampaignDetails;
