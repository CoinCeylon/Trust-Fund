
import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  ShieldCheck,
  Lock,
  Wallet,
} from "lucide-react";

import { campaigns } from "../data/campaigns";


const blockedWords = [
  "fuck",
  "shit",
  "bitch",
  "bastard",
  "asshole",
  "dick",
  "motherfucker",
];

function containsProfanity(text: string): boolean {
  const normalizedText = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

  return blockedWords.some((word) =>
    normalizedText.includes(word)
  );
}


function DonationForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const campaign = campaigns.find(
    (item) => item.id === Number(id)
  );

  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [message, setMessage] = useState("");

  if (!campaign) {
    return (
      <main className="donation-page">
        <div className="donation-card">
          <h2>Campaign Not Found</h2>
          <p>We couldn't find the campaign you're looking for.</p>
          <Link to="/campaigns">Back to Campaigns</Link>
        </div>
      </main>
    );
  }

  const percentage = Math.min(
    Math.round((campaign.raised / campaign.target) * 100),
    100
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!anonymous && containsProfanity(name)) {
      alert("Please use appropriate language in your name.");
      return;
    }

    if (containsProfanity(message)) {
      alert("Please remove inappropriate language from your message.");
      return;
    }

    const donationAmount = Number(amount);

    if (!Number.isFinite(donationAmount) || donationAmount <= 0) {
      alert("Please enter a valid donation amount.");
      return;
    }

    const donation = {
      id: `TF-${Date.now()}`,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      amount: donationAmount,
      donorName: anonymous ? "Anonymous" : name,
      donorEmail: email,
      anonymous,
      message,
      date: new Date().toISOString(),
      status: "demo",
    };

    // Save this demo donation for the dashboard.
    const existingDonations = JSON.parse(
      localStorage.getItem("trustfund_donations") || "[]"
    );

    existingDonations.push(donation);

    localStorage.setItem(
      "trustfund_donations",
      JSON.stringify(existingDonations)
    );

    // Move to the confirmation page.
    navigate("/donation-confirmation", {
      state: { donation },
    });
  };

  return (
    <main className="donation-page">

      <Link to={`/campaigns/${campaign.id}`} className="back-link">
        <ArrowLeft size={18} />
        Back to Campaign
      </Link>

      <div className="donation-layout">

        <section className="donation-form-section">

          <div className="donation-heading">
            <span className="tag">MAKE A DIFFERENCE</span>

            <h1>
              Support a <span>Better Future.</span>
            </h1>

            <p>
              Your contribution can create real change.
              Choose your donation amount and support this campaign.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="donation-form">

            <div className="form-group">
              <label>Donation Amount (LKR)</label>

              <div className="amount-input-wrapper">
                <span>Rs.</span>

                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required
                />
              </div>

              <div className="quick-amounts">
                {[500, 1000, 2500, 5000].map((value) => (
                  <button
                    type="button"
                    key={value}
                    className={
                      amount === String(value) ? "active" : ""
                    }
                    onClick={() => setAmount(String(value))}
                  >
                    Rs. {value.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-divider" />

            <h2>Donor Information</h2>

            <div className="form-group">
              <label>Your Name</label>

              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required={!anonymous}
                disabled={anonymous}
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <label className="anonymous-option">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(event) => setAnonymous(event.target.checked)}
              />

              <span>Make my donation anonymous</span>
            </label>

            <div className="form-group">
              <label>Message (Optional)</label>

              <textarea
                placeholder="Leave an encouraging message..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={3}
              />
            </div>

            <button type="submit" className="submit-donation-button">
              <Heart size={19} />
              Continue Donation
            </button>

            <p className="security-note">
              <Lock size={15} />
              Demo submission only — no payment will be processed.
            </p>

          </form>

        </section>

        <aside className="donation-summary">

          <span className="tag">YOUR IMPACT</span>

          <img
            src={campaign.image}
            alt={campaign.title}
          />

          <h2>{campaign.title}</h2>

          <p>{campaign.description}</p>

          <div className="summary-progress">
            <div className="summary-progress-info">
              <span>Raised so far</span>
              <strong>{percentage}%</strong>
            </div>

            <div className="progress-bar">
              <div style={{ width: `${percentage}%` }} />
            </div>

            <div className="summary-amounts">
              <strong>
                Rs. {campaign.raised.toLocaleString()}
              </strong>

              <span>
                of Rs. {campaign.target.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="summary-trust">
            <ShieldCheck size={21} />
            <div>
              <strong>Transparent Giving</strong>
              <span>Designed for traceable donations</span>
            </div>
          </div>

          <div className="summary-trust">
            <Wallet size={21} />
            <div>
              <strong>Blockchain Integration</strong>
              <span>Transaction verification will be connected later</span>
            </div>
          </div>

        </aside>

      </div>

    </main>
  );
}

export default DonationForm;
