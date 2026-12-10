
import { Link } from "react-router-dom";
import {
  UserRound,
  UsersRound,
  Building2,
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  FileCheck,
} from "lucide-react";

function StartFundraiser() {
  const applicantTypes = [
    {
      title: "Individual",
      description:
        "Raise funds for yourself or someone who needs financial assistance, medical treatment, or other essential support.",
      icon: UserRound,
      path: "/apply/individual",
      label: "For yourself or another person",
    },
    {
      title: "Family or Community",
      description:
        "Request support for a family facing hardship or a community project that can improve people's lives.",
      icon: UsersRound,
      path: "/apply/family-community",
      label: "For families and communities",
    },
    {
      title: "Organization",
      description:
        "Apply on behalf of a registered charity, foundation, or eligible organization supporting a meaningful cause.",
      icon: Building2,
      path: "/apply/organization",
      label: "For registered organizations",
    },
  ];

  return (
    <main className="start-fundraiser-page">
      {/* Hero */}
      <section className="fundraiser-hero">
        <span className="fundraiser-eyebrow">
          <HeartHandshake size={16} />
          MAKE A DIFFERENCE
        </span>

        <h1>
          Your cause deserves
          <br />
          <span>a chance to be heard.</span>
        </h1>

        <p>
          Whether you're seeking help for yourself, supporting a family,
          or bringing a community project to life, TrustFund is here to
          help you take the first step.
        </p>
      </section>

      {/* Applicant selection */}
      <section className="fundraiser-selection">
        <div className="fundraiser-section-heading">
          <span className="fundraiser-step">STEP 01 — APPLICANT TYPE</span>
          <h2>Who are you raising funds for?</h2>
          <p>
            Choose the option that best describes your fundraising request.
          </p>
        </div>

        <div className="fundraiser-type-grid">
          {applicantTypes.map((type) => {
            const Icon = type.icon;

            return (
              <article className="fundraiser-type-card" key={type.title}>
                <div className="fundraiser-type-icon">
                  <Icon size={30} />
                </div>

                <span className="fundraiser-type-label">
                  {type.label}
                </span>

                <h3>{type.title}</h3>

                <p>{type.description}</p>

                <Link
                  to={type.path}
                  className="fundraiser-type-link"
                >
                  Continue Application
                  <ArrowRight size={18} />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Important information */}
      <section className="fundraiser-information">
        <div className="fundraiser-info-heading">
          <ShieldCheck size={30} />
          <div>
            <h2>Every application matters.</h2>
            <p>
              We aim to build a responsible fundraising environment
              through an application review process.
            </p>
          </div>
        </div>

        <div className="fundraiser-info-grid">
          <div>
            <FileCheck size={23} />
            <h3>Supporting Documents</h3>
            <p>
              Applicants may need to provide relevant documents to
              support their fundraising requests.
            </p>
          </div>

          <div>
            <ShieldCheck size={23} />
            <h3>Application Review</h3>
            <p>
              Applications are intended to be reviewed before campaigns
              are approved for publication.
            </p>
          </div>

          <div>
            <HeartHandshake size={23} />
            <h3>Responsible Fundraising</h3>
            <p>
              Clear campaign purposes and accurate information help
              donors make informed decisions.
            </p>
          </div>
        </div>

        <p className="fundraiser-demo-notice">
          Note: Fundraiser applications and approval workflows are
          demonstration features until backend integration is completed.
        </p>
      </section>
    </main>
  );
}

export default StartFundraiser;
