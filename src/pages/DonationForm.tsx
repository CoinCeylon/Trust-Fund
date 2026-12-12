import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  ShieldCheck,
  Lock,
  Wallet,
} from "lucide-react";

import { campaigns } from "../data/campaigns";

const blockedWords = [
  "fuck", "shit", "bitch", "bastard",
  "asshole", "dick", "motherfucker",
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
  const campaign = campaigns.find(
    (item) => item.id === Number(id)
  );

  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [txHash, setTxHash] = useState("");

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

  const handleSubmit = async (
  event: React.FormEvent<HTMLFormElement>
) => {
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

  if (!/^[a-fA-F0-9]{64}$/.test(txHash)) {
    alert("Please enter a valid 64-character transaction hash.");
    return;
  }

  const token = localStorage.getItem("trustfund_token");

  if (!token) {
    alert("Please login before making a donation.");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/api/donations",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          campaignId: campaign.id,
          txHash,
          donorName: anonymous ? "Anonymous" : name,
          donorEmail: email,
          anonymous,
          message,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      alert(result.message || "Donation verification failed.");
      return;
    }

    alert("Donation successfully verified on Cardano Preprod!");

    console.log("Verified donation:", result.donation);

  } catch (error) {
    console.error("Donation API Error:", error);
    alert("Cannot connect to backend server.");
  }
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
                    className={amount === String(value) ? "active" : ""}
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

            <div className="form-group">
              <label>Cardano Preprod Transaction Hash</label>

              <input
                type="text"
                placeholder="Enter your transaction hash"
                value={txHash}
                onChange={(event) => setTxHash(event.target.value.trim())}
                required
              />
            </div>

            <button type="submit" className="submit-donation-button">
              <Heart size={19} />
              Continue Donation
            </button>

            <p className="security-note">
              <Lock size={15} />
              Preprod testnet only — transaction verification is not yet connected.
            </p>
          </form>
        </section>

        <aside className="donation-summary">
          <span className="tag">YOUR IMPACT</span>

          <img src={campaign.image} alt={campaign.title} />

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
              <strong>Rs. {campaign.raised.toLocaleString()}</strong>
              <span>of Rs. {campaign.target.toLocaleString()}</span>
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
              <span>Cardano Preprod verification planned</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default DonationForm;
