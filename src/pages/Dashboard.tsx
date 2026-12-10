
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  Wallet,
  Receipt,
  ArrowRight,
  ShieldCheck,
  Clock,
  ExternalLink,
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

function getSavedDonations(): Donation[] {
  try {
    const saved = JSON.parse(
      localStorage.getItem("trustfund_donations") || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function Dashboard() {
  const [donations] = useState<Donation[]>(getSavedDonations);

  const totalAmount = donations.reduce(
    (total, donation) => total + Number(donation.amount || 0),
    0
  );

  const campaignCount = new Set(
    donations.map((donation) => donation.campaignId)
  ).size;

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">
        <section className="dashboard-header">
          <div>
            <span className="tag">YOUR TRUSTFUND OVERVIEW</span>
            <h1>
              Your Giving <span>Dashboard.</span>
            </h1>
            <p>
              Keep track of your donation submissions and the causes
              you've supported.
            </p>
          </div>

          <Link to="/campaigns" className="dashboard-explore-button">
            Explore Campaigns <ArrowRight size={18} />
          </Link>
        </section>

        <section className="dashboard-notice">
          <ShieldCheck size={21} />
          <div>
            <strong>Demonstration Dashboard</strong>
            <p>
              These records are stored locally in this browser.
              They are demo submissions, not verified payments.
            </p>
          </div>
        </section>

        <section className="dashboard-stats">
          <article className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <Receipt size={23} />
            </div>
            <span>Total Submissions</span>
            <strong>{donations.length}</strong>
            <small>Donation records created</small>
          </article>

          <article className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <Wallet size={23} />
            </div>
            <span>Total Submitted Amount</span>
            <strong>
              Rs. {totalAmount.toLocaleString("en-LK")}
            </strong>
            <small>Demo amount, not money received</small>
          </article>

          <article className="dashboard-stat-card">
            <div className="dashboard-stat-icon">
              <Heart size={23} />
            </div>
            <span>Campaigns Supported</span>
            <strong>{campaignCount}</strong>
            <small>Different campaigns selected</small>
          </article>
        </section>

        <section className="dashboard-history">
          <div className="dashboard-section-heading">
            <div>
              <span className="tag">YOUR ACTIVITY</span>
              <h2>Donation History</h2>
              <p>Your previously submitted donation records.</p>
            </div>
            <span className="dashboard-record-count">
              {donations.length} RECORDS
            </span>
          </div>

          {donations.length === 0 ? (
            <div className="dashboard-empty">
              <div className="dashboard-empty-icon">
                <Heart size={34} />
              </div>
              <h3>No Donation Records Yet</h3>
              <p>
                Your donation submissions will appear here when
                you support a campaign.
              </p>
              <Link to="/campaigns" className="dashboard-explore-button">
                Find a Campaign <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <div className="dashboard-donation-list">
              {[...donations].reverse().map((donation, index) => (
                <article
                  className="dashboard-donation-item"
                  key={donation.id || index}
                >
                  <div className="dashboard-donation-icon">
                    <Heart size={21} />
                  </div>

                  <div className="dashboard-donation-info">
                    <h3>{donation.campaignTitle}</h3>
                    <span>
                      Reference: {donation.id}
                    </span>
                    <small>
                      {new Date(donation.date).toLocaleString("en-LK")}
                    </small>
                  </div>

                  <div className="dashboard-donation-amount">
                    <strong>
                      Rs. {Number(donation.amount).toLocaleString("en-LK")}
                    </strong>
                    <span className="dashboard-demo-status">
                      <Clock size={13} />
                      Demo — Not Paid
                    </span>
                  </div>

                  <Link
                    to={`/campaigns/${donation.campaignId}`}
                    className="dashboard-view-link"
                    aria-label={`View ${donation.campaignTitle}`}
                    title="View campaign"
                  >
                    <ExternalLink size={18} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-bottom-note">
          <ShieldCheck size={22} />
          <div>
            <strong>Built for Transparent Giving</strong>
            <p>
              Blockchain transaction verification will be connected
              when the backend and blockchain integration is ready.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
