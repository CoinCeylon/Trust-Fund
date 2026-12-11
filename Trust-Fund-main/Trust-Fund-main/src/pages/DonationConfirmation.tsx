
import { Link, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Heart,
  ShieldCheck,
  ArrowRight,
  Receipt,
  Clock,
} from "lucide-react";

type Donation = {
  id: string;
  campaignId: number;
  campaignTitle: string;
  amount: number;
  donorName: string;
  donorEmail: string;
  anonymous: boolean;
  message: string;
  date: string;
  status: string;
};

function DonationConfirmation() {
  const location = useLocation();
  const donation = location.state?.donation as Donation | undefined;

  if (!donation) {
    return (
      <main className="confirmation-page">
        <div className="confirmation-card">
          <Receipt size={42} />
          <h1>No Donation Details Found</h1>
          <p>
            Please submit a donation first to view its confirmation details.
          </p>
          <Link to="/campaigns" className="confirmation-primary-button">
            Explore Campaigns <ArrowRight size={18} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="confirmation-page">
      <div className="confirmation-glow"></div>

      <section className="confirmation-card">
        <div className="confirmation-icon">
          <CheckCircle2 size={48} />
        </div>

        <span className="tag">TRUSTFUND DONATION RECORD</span>

        <h1>
          Thank You for <span>Making a Difference.</span>
        </h1>

        <p className="confirmation-description">
          Your donation submission has been recorded in this demonstration
          of the TrustFund platform.
        </p>

        <div className="confirmation-status">
          <Clock size={18} />
          <div>
            <strong>Demo Submission </strong>
            <span>No payment has been processed.</span>
          </div>
        </div>

        <div className="confirmation-details">
          <div className="confirmation-reference">
            <span>DONATION REFERENCE : </span>
            <strong>{donation.id}</strong>
          </div>

          <div className="confirmation-amount">
            <span>Donation Amount : </span>
            <strong>
              Rs. {donation.amount.toLocaleString("en-LK")}
            </strong>
          </div>

          <div className="confirmation-divider"></div>

          <div className="confirmation-row">
            <span>Campaign : </span>
            <strong>{donation.campaignTitle}</strong>
          </div>

          <div className="confirmation-row">
            <span>Donor : </span>
            <strong>{donation.anonymous ? "Anonymous" : donation.donorName}</strong>
          </div>

          <div className="confirmation-row">
            <span>Email : </span>
            <strong>{donation.donorEmail}</strong>
          </div>

          <div className="confirmation-row">
            <span>Date : </span>
            <strong>
              {new Date(donation.date).toLocaleString("en-LK")}
            </strong>
          </div>

          {donation.message && (
            <div className="confirmation-message">
              <span>Donor Message</span>
              <p>"{donation.message}"</p>
            </div>
          )}
        </div>

        <div className="confirmation-trust">
          <ShieldCheck size={22} />
          <div>
            <strong>Transparency by Design </strong>
            <span>
              Blockchain verification will be connected during backend
              integration.
            </span>
          </div>
        </div>

        <div className="confirmation-actions">
          <Link to="/campaigns" className="confirmation-primary-button">
            Explore More Campaigns <ArrowRight size={18} />
          </Link>

          <Link to="/dashboard" className="confirmation-secondary-button">
            View My Dashboard
          </Link>
        </div>

        <div className="confirmation-footer">
          <Heart size={15} />
          Thank you for being part of a more transparent future.
        </div>
      </section>
    </main>
  );
}

export default DonationConfirmation;
