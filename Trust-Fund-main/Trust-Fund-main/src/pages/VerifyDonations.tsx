/*
function VerifyDonations() { //Creates a React component
  return ( //Defines What appears on the screen
    //Allows us to style the page using CSS
    <div className="verify-page"> 
      <h1>Verify Your Donation</h1>
      <p>
        Track your donations and verify transactions
        transparently using blockchain technology.
      </p>
    </div>
  );
}

export default VerifyDonations; //Allows other files to import this component
*/


import { useState } from "react";
import {
  Search,
  ShieldCheck,
  Database,
  Clock,
  AlertCircle,
  ArrowRight,
  Hash,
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

function VerifyDonations() {
  const [reference, setReference] = useState("");
  const [donation, setDonation] = useState<Donation | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const searchValue = reference.trim();

    if (!searchValue) {
      setDonation(null);
      setSearched(false);
      return;
    }

    const records = getSavedDonations();

    const foundDonation = records.find(
      (item: Donation) =>
        item.id.toLowerCase() === searchValue.toLowerCase()
    );

    setDonation(foundDonation || null);
    setSearched(true);
  };

  return (
    <main className="verify-page">
      <div className="verify-container">

        <section className="verify-hero">
          <div className="verify-eyebrow">
            <span className="verify-live-dot"></span>
            TRANSPARENCY VERIFICATION CENTRE
          </div>

          <h1>
            Verify Your <span>Donation.</span>
          </h1>

          <p>
            Explore donation records and track their verification
            status through the TrustFund transparency system.
          </p>
        </section>

        <section className="verify-search-card">
          <div className="verify-search-icon">
            <ShieldCheck size={30} />
          </div>

          <h2>Transaction Lookup</h2>

          <p>
            Enter your TrustFund donation reference to find its record.
          </p>

          <form onSubmit={handleSearch} className="verify-search-form">
            <div className="verify-input-wrapper">
              <Hash size={19} />
              <input
                type="text"
                placeholder="Enter donation reference (e.g. TF-1796138985602)"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
              />
            </div>

            <button type="submit" className="verify-search-button">
              <Search size={18} />
              Search Record
            </button>
          </form>

          <div className="verify-search-hint">
            <AlertCircle size={15} />
            Search using the donation reference shown on your confirmation page.
          </div>
        </section>

        {searched && !donation && (
          <section className="verify-result verify-not-found">
            <AlertCircle size={25} />
            <div>
              <h3>No Donation Record Found</h3>
              <p>
                We couldn't find a record matching that reference.
                Please check the reference and try again.
              </p>
            </div>
          </section>
        )}

        {searched && donation && (
          <section className="verify-result">
            <div className="verify-result-heading">
              <div>
                <span className="tag">RECORD FOUND</span>
                <h2>Donation Record Details</h2>
              </div>

              <span className="verify-demo-badge">
                <Clock size={14} />
                Demo Record
              </span>
            </div>

            <div className="verify-record-grid">
              <div className="verify-record-item">
                <span>Donation Reference</span>
                <strong>{donation.id}</strong>
              </div>

              <div className="verify-record-item">
                <span>Donation Amount</span>
                <strong>
                  Rs. {Number(donation.amount).toLocaleString("en-LK")}
                </strong>
              </div>

              <div className="verify-record-item">
                <span>Campaign</span>
                <strong>{donation.campaignTitle}</strong>
              </div>

              <div className="verify-record-item">
                <span>Donor</span>
                <strong>
                  {donation.anonymous ? "Anonymous" : donation.donorName}
                </strong>
              </div>

              <div className="verify-record-item">
                <span>Email</span>
                <strong>{donation.donorEmail}</strong>
              </div>

              <div className="verify-record-item">
                <span>Submission Date</span>
                <strong>
                  {new Date(donation.date).toLocaleString("en-LK")}
                </strong>
              </div>
            </div>

            <div className="verify-blockchain-status">
              <Database size={23} />
              <div>
                <strong>Blockchain Verification Pending Integration</strong>
                <p>
                  This donation reference exists in the local demonstration
                  database. No on-chain transaction has been verified.
                </p>
              </div>
            </div>
          </section>
        )}

        <section className="verify-process">
          <div className="verify-process-heading">
            <span className="tag">OUR TRANSPARENCY FRAMEWORK</span>
            <h2>How Verification Works</h2>
          </div>

          <div className="verify-process-grid">
            <article className="verify-process-card">
              <div className="verify-process-number">01</div>
              <ShieldCheck size={27} />
              <h3>Donation Submitted</h3>
              <p>
                A donation submission receives a unique TrustFund reference.
              </p>
            </article>

            <article className="verify-process-card">
              <div className="verify-process-number">02</div>
              <Database size={27} />
              <h3>Blockchain Recording</h3>
              <p>
                The integrated system will record eligible transactions
                on the connected blockchain.
              </p>
            </article>

            <article className="verify-process-card">
              <div className="verify-process-number">03</div>
              <ShieldCheck size={27} />
              <h3>Public Verification</h3>
              <p>
                Users will be able to inspect transaction details and
                verify on-chain records.
              </p>
            </article>
          </div>
        </section>

        <div className="verify-footer-note">
          <ShieldCheck size={19} />
          <span>
            TrustFund is designed to make charitable giving more transparent
            and accountable.
          </span>
          <ArrowRight size={17} />
        </div>

      </div>
    </main>
  );
}

export default VerifyDonations;
