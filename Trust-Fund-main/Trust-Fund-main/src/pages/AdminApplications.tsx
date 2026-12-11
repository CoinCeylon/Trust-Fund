
import { useState } from "react";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  ShieldCheck,
} from "lucide-react";


interface Application {
  reference: string;

  applicant: {
    fullName: string;
    email: string;
    phone: string;
    country: string;
    countryCode?: string;
    address?: string;
  };

  beneficiary: {
    fullName: string;
    relationship: string;
    contact: string;
    country: string;
  };

  applyingFor: string;

  cause: {
    category: string;
    title: string;
    story: string;
    medicalProvider?: string;
    treatmentEstimate?: string;
    educationInstitution?: string;
    educationExpenses?: string;
  };

  financialDetails: {
    requestedAmount: number;
    currency: string;
    fundUsage: string;
  };

  supportingFileNames: string[];

  status: string;
  submittedAt: string;
  reviewNotes?: string;
  reviewedAt?: string;
}


function AdminApplications() {

  // LOAD APPLICATIONS FROM LOCAL STORAGE
  const [applications] = useState<Application[]>(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem("trustfund_applications") || "[]"
      );

      return Array.isArray(saved)
        ? (saved as Application[])
        : [];
    } catch {
      return [];
    }
  });

  // SEARCH AND FILTER STATES
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // APPLICATION STATISTICS
  const pending = applications.filter(
    (app) => app.status === "pending_review_demo"
  ).length;

  const approved = applications.filter(
    (app) => app.status === "approved"
  ).length;

  const rejected = applications.filter(
    (app) => app.status === "rejected"
  ).length;

  // FILTER APPLICATIONS
  const filteredApplications = applications.filter((app) => {

    const matchesSearch =
      app.applicant.fullName
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      app.reference
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "pending" &&
        app.status === "pending_review_demo") ||
      app.status === filter;

    return matchesSearch && matchesFilter;
  });

  // PAGE UI
  return (
    <main className="admin-applications-page">

      <div className="admin-applications-container">

        {/* PAGE HEADING */}
        <div className="admin-page-heading">

          <span className="admin-eyebrow">
            <ShieldCheck size={16} />
            ADMINISTRATION
          </span>

          <h1>Application Management</h1>

          <p>
            Review and manage individual fundraising applications.
          </p>

        </div>

        {/* STATISTICS */}
        <div className="admin-stats">

          <div className="admin-stat-card">
            <ClipboardList />
            <h2>{applications.length}</h2>
            <p>Total Applications</p>
          </div>

          <div className="admin-stat-card">
            <Clock />
            <h2>{pending}</h2>
            <p>Pending Review</p>
          </div>

          <div className="admin-stat-card">
            <CheckCircle2 />
            <h2>{approved}</h2>
            <p>Approved</p>
          </div>

          <div className="admin-stat-card">
            <XCircle />
            <h2>{rejected}</h2>
            <p>Rejected</p>
          </div>

        </div>

        {/* APPLICATION LIST */}
        <section className="admin-applications-panel">

          <div className="admin-panel-heading">

            <div>
              <h2>Submitted Applications</h2>

              <p>
                Review submitted fundraiser requests.
              </p>
            </div>

          </div>

          {/* SEARCH AND FILTER */}
          <div className="admin-toolbar">

            <div className="admin-search">

              <Search size={18} />

              <input
                type="text"
                placeholder="Search name or reference..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
            >
              <option value="all">All Applications</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

          </div>

          {/* APPLICATION CARDS */}
          <div className="admin-application-list">

            {filteredApplications.length === 0 ? (

              <div className="admin-empty-state">

                <ClipboardList size={40} />

                <h3>No applications found</h3>

                <p>
                  Applications will appear here after submission.
                </p>

              </div>

            ) : (

              filteredApplications.map((app) => (

                <article
                  className="admin-application-card"
                  key={app.reference}
                >

                  <div className="admin-application-info">

                    <span>{app.reference}</span>

                    <h3>{app.applicant.fullName}</h3>

                    <p>{app.cause.title}</p>

                    <small>
                      {app.cause.category} · {app.applicant.country}
                    </small>

                  </div>

                  <div className="admin-application-amount">

                    <strong>
                      {app.financialDetails.currency}{" "}
                      {Number(
                        app.financialDetails.requestedAmount
                      ).toLocaleString()}
                    </strong>

                    <span
                      className={`admin-status ${
                        app.status === "pending_review_demo"
                          ? "pending"
                          : app.status
                      }`}
                    >
                      {app.status === "pending_review_demo"
                        ? "Pending Review"
                        : app.status}
                    </span>

                  </div>

                  <button
                    type="button"
                    className="admin-view-button"
                    onClick={() =>
                      alert(
                        `Application: ${app.reference}\n` +
                        `Applicant: ${app.applicant.fullName}\n` +
                        `Email: ${app.applicant.email}`
                      )
                    }
                  >
                    <Eye size={16} />
                    View
                  </button>

                </article>

              ))

            )}

          </div>

        </section>

      </div>

    </main>
  );
}

export default AdminApplications;
