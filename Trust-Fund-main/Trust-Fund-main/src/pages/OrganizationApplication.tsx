
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Plus,
  Trash2,
  ShieldCheck,
} from "lucide-react";

interface BudgetItem {
  id: string;
  item: string;
  quantity: string;
  unitPrice: string;
}

interface OrganizationForm {
  organizationName: string;
  registrationNumber: string;
  registrationDate: string;
  organizationType: string;
  website: string;
  organizationAddress: string;
  organizationBackground: string;

  representativeName: string;
  representativePosition: string;
  representativeEmail: string;
  representativePhone: string;

  projectTitle: string;
  projectLocation: string;
  projectObjectives: string;
  beneficiaryCount: string;
  projectTimeline: string;

  currency: string;
  requestedAmount: string;
  fundUsage: string;

  supportSignatures: string;
  requiresFiftySignatures: boolean;

  declaration: boolean;
}

interface OrganizationDraft {
  form: OrganizationForm;
  budgetItems: BudgetItem[];
  files: string[];
}

const DRAFT_KEY = "trustfund_organization_draft";
const APPLICATIONS_KEY = "trustfund_applications";

const steps = [
  "Organization",
  "Representative",
  "Project",
  "Budget",
  "Funding",
  "Documents",
  "Review",
];

const initialForm: OrganizationForm = {
  organizationName: "",
  registrationNumber: "",
  registrationDate: "",
  organizationType: "",
  website: "",
  organizationAddress: "",
  organizationBackground: "",

  representativeName: "",
  representativePosition: "",
  representativeEmail: "",
  representativePhone: "",

  projectTitle: "",
  projectLocation: "",
  projectObjectives: "",
  beneficiaryCount: "",
  projectTimeline: "",

  currency: "LKR",
  requestedAmount: "",
  fundUsage: "",

  supportSignatures: "",
  requiresFiftySignatures: false,

  declaration: false,
};

const createBudgetItem = (): BudgetItem => ({
  id: crypto.randomUUID(),
  item: "",
  quantity: "1",
  unitPrice: "",
});

function loadDraft(): OrganizationDraft {
  try {
    const saved = localStorage.getItem(DRAFT_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (parsed.form) {
        return {
          form: { ...initialForm, ...parsed.form },
          budgetItems:
            Array.isArray(parsed.budgetItems) && parsed.budgetItems.length
              ? parsed.budgetItems
              : [createBudgetItem()],
          files: Array.isArray(parsed.files) ? parsed.files : [],
        };
      }

      return {
        form: { ...initialForm, ...parsed },
        budgetItems: [createBudgetItem()],
        files: [],
      };
    }
  } catch {
    // Start with a fresh draft if stored data is invalid.
  }

  return {
    form: initialForm,
    budgetItems: [createBudgetItem()],
    files: [],
  };
}

function OrganizationApplication() {
  const [draft] = useState(loadDraft);

  const [form, setForm] = useState<OrganizationForm>(draft.form);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(draft.budgetItems);
  const [files, setFiles] = useState<string[]>(draft.files);

  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [successReference, setSuccessReference] = useState("");

  const budgetTotal = budgetItems.reduce(
    (total, item) =>
      total +
      (Number(item.quantity) || 0) *
        (Number(item.unitPrice) || 0),
    0
  );

  useEffect(() => {
    const savedDraft: OrganizationDraft = {
      form,
      budgetItems,
      files,
    };

    localStorage.setItem(DRAFT_KEY, JSON.stringify(savedDraft));
  }, [form, budgetItems, files]);

  const updateField = (
    name: keyof OrganizationForm,
    value: string | boolean
  ) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const updateBudgetItem = (
    id: string,
    field: keyof BudgetItem,
    value: string
  ) => {
    setBudgetItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );

    setError("");
  };

  const addBudgetItem = () => {
    setBudgetItems((previous) => [
      ...previous,
      createBudgetItem(),
    ]);
  };

  const removeBudgetItem = (id: string) => {
    setBudgetItems((previous) =>
      previous.length > 1
        ? previous.filter((item) => item.id !== id)
        : previous
    );
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    const allowed = /\.(pdf|jpg|jpeg|png)$/i;

    if (selectedFiles.some((file) => !allowed.test(file.name))) {
      setError("Please select only PDF, JPG, JPEG, or PNG files.");
      event.target.value = "";
      return;
    }

    setFiles((previous) => [
      ...previous,
      ...selectedFiles.map((file) => file.name),
    ]);

    setError("");
    event.target.value = "";
  };

  const validateStep = (): string => {
    if (step === 0) {
      if (
        !form.organizationName.trim() ||
        !form.registrationNumber.trim() ||
        !form.registrationDate ||
        !form.organizationType ||
        !form.organizationAddress.trim() ||
        !form.organizationBackground.trim()
      ) {
        return "Please complete all required organization details.";
      }
    }

    if (step === 1) {
      if (
        !form.representativeName.trim() ||
        !form.representativePosition.trim() ||
        !form.representativeEmail.trim() ||
        !form.representativePhone.trim()
      ) {
        return "Please complete all representative details.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.representativeEmail)) {
        return "Please enter a valid representative email address.";
      }

      if (form.representativePhone.replace(/\D/g, "").length < 7) {
        return "Please enter a valid representative phone number.";
      }
    }

    if (step === 2) {
      if (
        !form.projectTitle.trim() ||
        !form.projectLocation.trim() ||
        !form.projectObjectives.trim() ||
        !form.beneficiaryCount ||
        Number(form.beneficiaryCount) <= 0 ||
        !form.projectTimeline.trim()
      ) {
        return "Please complete all project information.";
      }
    }

    if (step === 3) {
      const incomplete = budgetItems.some(
        (item) =>
          !item.item.trim() ||
          !item.quantity ||
          !item.unitPrice ||
          Number(item.quantity) <= 0 ||
          Number(item.unitPrice) < 0
      );

      if (incomplete) {
        return "Please complete every budget item with a valid quantity and unit price.";
      }
    }

    if (step === 4) {
      if (
        !form.requestedAmount ||
        Number(form.requestedAmount) <= 0 ||
        !form.fundUsage.trim()
      ) {
        return "Please enter the requested amount and explain how the funds will be used.";
      }

      if (
        form.requiresFiftySignatures &&
        Number(form.supportSignatures) < 50
      ) {
        return "At least 50 supporting signatures are required under the selected policy.";
      }
    }

    if (step === 6 && !form.declaration) {
      return "Please accept the declaration before submitting.";
    }

    return "";
  };

  const nextStep = () => {
    const validationError = validateStep();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setStep((previous) => Math.min(previous + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousStep = () => {
    setError("");
    setStep((previous) => Math.max(previous - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateStep();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(APPLICATIONS_KEY) || "[]"
      );

      const applications = Array.isArray(saved) ? saved : [];
      const reference = `TF-ORG-${crypto.randomUUID()}`;

      const application = {
        reference,
        applicationType: "organization",

        applicant: {
          fullName: form.representativeName,
          email: form.representativeEmail,
          phone: form.representativePhone,
          country: "",
          address: form.organizationAddress,
        },

        organization: {
          name: form.organizationName,
          registrationNumber: form.registrationNumber,
          registrationDate: form.registrationDate,
          type: form.organizationType,
          website: form.website,
          address: form.organizationAddress,
          background: form.organizationBackground,

          authorizedRepresentative: {
            name: form.representativeName,
            position: form.representativePosition,
            email: form.representativeEmail,
            phone: form.representativePhone,
          },
        },

        cause: {
          category: "Organization Project",
          title: form.projectTitle,
          description: form.projectObjectives,
        },

        projectDetails: {
          location: form.projectLocation,
          objectives: form.projectObjectives,
          beneficiaryCount: Number(form.beneficiaryCount),
          timeline: form.projectTimeline,

          budgetItems: budgetItems.map((item) => ({
            item: item.item,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unitPrice),
            total:
              Number(item.quantity) * Number(item.unitPrice),
          })),

          budgetTotal,
          supportSignatures: Number(form.supportSignatures) || 0,
          requiresFiftySignatures: form.requiresFiftySignatures,
        },

        financialDetails: {
          requestedAmount: Number(form.requestedAmount),
          currency: form.currency,
          fundUsage: form.fundUsage,
        },

        supportingDocuments: files,
        status: "pending_review_demo",
        submittedAt: new Date().toISOString(),
      };

      applications.push(application);

      localStorage.setItem(
        APPLICATIONS_KEY,
        JSON.stringify(applications)
      );

      localStorage.removeItem(DRAFT_KEY);
      setSuccessReference(reference);
      setError("");
    } catch {
      setError("Unable to save your application. Please try again.");
    }
  };

  if (successReference) {
    return (
      <main className="organization-page">
        <div className="org-success-card">
          <div className="org-success-icon">
            <CheckCircle2 size={48} />
          </div>

          <h1>Application Submitted!</h1>

          <p>
            Your organization's application has been saved for
            demonstration purposes.
          </p>

          <div className="org-reference">
            <span>Application Reference</span>
            <strong>{successReference}</strong>
          </div>

          <p className="org-success-note">
            Your application is currently pending review.
          </p>

          <Link to="/" className="org-primary-button">
            Return to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="organization-page">
      <div className="org-container">
        <Link to="/start-fundraiser" className="org-back-link">
          <ArrowLeft size={17} />
          Back to Fundraiser Categories
        </Link>

        <header className="org-header">
          <span className="org-eyebrow">
            TRUSTFUND ORGANIZATION APPLICATION
          </span>

          <h1>
            Organization <span>Application</span>
          </h1>

          <p>
            Complete the following steps to submit your organization's
            fundraising application.
          </p>
        </header>

        <div className="org-step-progress">
          <div className="org-step-progress-top">
            <span>APPLICATION PROGRESS</span>
            <strong>STEP {step + 1} OF {steps.length}</strong>
          </div>

          <div className="org-step-track">
            <div
              className="org-step-fill"
              style={{
                width: `${((step + 1) / steps.length) * 100}%`,
              }}
            />
          </div>

          <div className="org-step-labels">
            {steps.map((label, index) => (
              <div
                key={label}
                className={`org-step-label ${
                  index === step
                    ? "active"
                    : index < step
                      ? "completed"
                      : ""
                }`}
              >
                <span>
                  {index < step ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    index + 1
                  )}
                </span>
                <small>{label}</small>
              </div>
            ))}
          </div>
        </div>

        <form className="org-form" onSubmit={handleSubmit}>
          {step === 0 && (
            <section className="org-section">
              <div className="org-section-heading">
                <Building2 size={22} />
                <div>
                  <h2>Organization Details</h2>
                  <p>Provide your organization's registration information.</p>
                </div>
              </div>

              <div className="org-grid">
                <div className="org-field org-full">
                  <label>Organization Name *</label>
                  <input
                    value={form.organizationName}
                    onChange={(e) => updateField("organizationName", e.target.value)}
                    placeholder="Registered organization name"
                  />
                </div>

                <div className="org-field">
                  <label>Registration Number *</label>
                  <input
                    value={form.registrationNumber}
                    onChange={(e) => updateField("registrationNumber", e.target.value)}
                    placeholder="Registration number"
                  />
                </div>

                <div className="org-field">
                  <label>Registration Date *</label>
                  <input
                    type="date"
                    value={form.registrationDate}
                    onChange={(e) => updateField("registrationDate", e.target.value)}
                  />
                </div>

                <div className="org-field">
                  <label>Organization Type *</label>
                  <select
                    value={form.organizationType}
                    onChange={(e) => updateField("organizationType", e.target.value)}
                  >
                    <option value="">Select organization type</option>
                    <option value="Non-profit organization">Non-profit organization</option>
                    <option value="Charity">Charity</option>
                    <option value="Community organization">Community organization</option>
                    <option value="Educational institution">Educational institution</option>
                    <option value="Religious organization">Religious organization</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="org-field">
                  <label>Website (Optional)</label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => updateField("website", e.target.value)}
                    placeholder="https://example.org"
                  />
                </div>

                <div className="org-field org-full">
                  <label>Organization Address *</label>
                  <textarea
                    rows={3}
                    value={form.organizationAddress}
                    onChange={(e) => updateField("organizationAddress", e.target.value)}
                    placeholder="Registered organization address"
                  />
                </div>

                <div className="org-field org-full">
                  <label>Organization Background *</label>
                  <textarea
                    rows={5}
                    value={form.organizationBackground}
                    onChange={(e) => updateField("organizationBackground", e.target.value)}
                    placeholder="Explain your organization's mission, activities, history, and previous work."
                  />
                </div>
              </div>
            </section>
          )}

          {step === 1 && (
            <section className="org-section">
              <div className="org-section-heading">
                <ShieldCheck size={22} />
                <div>
                  <h2>Authorized Representative</h2>
                  <p>Details of the person authorized to submit this application.</p>
                </div>
              </div>

              <div className="org-grid">
                <div className="org-field">
                  <label>Representative Full Name *</label>
                  <input
                    value={form.representativeName}
                    onChange={(e) => updateField("representativeName", e.target.value)}
                    placeholder="Full name"
                  />
                </div>

                <div className="org-field">
                  <label>Position in Organization *</label>
                  <input
                    value={form.representativePosition}
                    onChange={(e) => updateField("representativePosition", e.target.value)}
                    placeholder="e.g. Director, Secretary"
                  />
                </div>

                <div className="org-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    value={form.representativeEmail}
                    onChange={(e) => updateField("representativeEmail", e.target.value)}
                    placeholder="representative@example.com"
                  />
                </div>

                <div className="org-field">
                  <label>Contact Number *</label>
                  <input
                    type="tel"
                    value={form.representativePhone}
                    onChange={(e) => updateField("representativePhone", e.target.value)}
                    placeholder="Contact number"
                  />
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="org-section">
              <div className="org-section-heading">
                <Building2 size={22} />
                <div>
                  <h2>Project Information</h2>
                  <p>Describe the project for which funding is requested.</p>
                </div>
              </div>

              <div className="org-grid">
                <div className="org-field">
                  <label>Project Title *</label>
                  <input
                    value={form.projectTitle}
                    onChange={(e) => updateField("projectTitle", e.target.value)}
                    placeholder="Project title"
                  />
                </div>

                <div className="org-field">
                  <label>Project Location *</label>
                  <input
                    value={form.projectLocation}
                    onChange={(e) => updateField("projectLocation", e.target.value)}
                    placeholder="Town, district, country"
                  />
                </div>

                <div className="org-field">
                  <label>Expected Number of Beneficiaries *</label>
                  <input
                    type="number"
                    min="1"
                    value={form.beneficiaryCount}
                    onChange={(e) => updateField("beneficiaryCount", e.target.value)}
                    placeholder="e.g. 500"
                  />
                </div>

                <div className="org-field">
                  <label>Project Timeline *</label>
                  <input
                    value={form.projectTimeline}
                    onChange={(e) => updateField("projectTimeline", e.target.value)}
                    placeholder="e.g. 6 months"
                  />
                </div>

                <div className="org-field org-full">
                  <label>Project Objectives and Description *</label>
                  <textarea
                    rows={5}
                    value={form.projectObjectives}
                    onChange={(e) => updateField("projectObjectives", e.target.value)}
                    placeholder="Explain the problem, objectives, activities, and expected results."
                  />
                </div>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="org-section">
              <div className="org-section-heading">
                <Building2 size={22} />
                <div>
                  <h2>Detailed Project Budget</h2>
                  <p>List each item, quantity, unit price, and calculated total.</p>
                </div>
              </div>

              <div className="org-budget">
                <div className="org-budget-heading">
                  <div>
                    <h3>Budget Items</h3>
                    <p>Add all materials, services, and project expenses.</p>
                  </div>

                  <button type="button" className="org-add-button" onClick={addBudgetItem}>
                    <Plus size={16} />
                    Add Item
                  </button>
                </div>

                {budgetItems.map((item, index) => {
                  const total =
                    (Number(item.quantity) || 0) *
                    (Number(item.unitPrice) || 0);

                  return (
                    <div className="org-budget-row" key={item.id}>
                      <div className="org-field">
                        <label>Item {index + 1}</label>
                        <input
                          value={item.item}
                          onChange={(e) => updateBudgetItem(item.id, "item", e.target.value)}
                          placeholder="e.g. Cement bags"
                        />
                      </div>

                      <div className="org-field">
                        <label>Quantity</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateBudgetItem(item.id, "quantity", e.target.value)}
                        />
                      </div>

                      <div className="org-field">
                        <label>Unit Price</label>
                        <input
                          type="number"
                          min="0"
                          value={item.unitPrice}
                          onChange={(e) => updateBudgetItem(item.id, "unitPrice", e.target.value)}
                          placeholder="Price per unit"
                        />
                      </div>

                      <div className="org-item-total">
                        <span>Item Total</span>
                        <strong>
                          {form.currency} {total.toLocaleString("en-US")}
                        </strong>
                      </div>

                      <button
                        type="button"
                        className="org-remove-button"
                        onClick={() => removeBudgetItem(item.id)}
                        disabled={budgetItems.length === 1}
                        aria-label={`Remove budget item ${index + 1}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  );
                })}

                <div className="org-budget-total">
                  <span>Total Estimated Project Cost</span>
                  <strong>
                    {form.currency}{" "}
                    {budgetTotal.toLocaleString("en-US", {
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </div>
              </div>
            </section>
          )}

          {step === 4 && (
            <section className="org-section">
              <div className="org-section-heading">
                <ShieldCheck size={22} />
                <div>
                  <h2>Funding and Community Support</h2>
                  <p>Provide the funding request and relevant verification information.</p>
                </div>
              </div>

              <div className="org-grid">
                <div className="org-field">
                  <label>Currency *</label>
                  <select
                    value={form.currency}
                    onChange={(e) => updateField("currency", e.target.value)}
                  >
                    <option value="LKR">LKR - Sri Lankan Rupee</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                  </select>
                </div>

                <div className="org-field">
                  <label>Requested Funding Amount *</label>
                  <input
                    type="number"
                    min="1"
                    value={form.requestedAmount}
                    onChange={(e) => updateField("requestedAmount", e.target.value)}
                    placeholder="Enter requested amount"
                  />
                </div>

                <div className="org-field org-full">
                  <label>How Will the Funds Be Used? *</label>
                  <textarea
                    rows={4}
                    value={form.fundUsage}
                    onChange={(e) => updateField("fundUsage", e.target.value)}
                    placeholder="Explain how the requested funding will be allocated."
                  />
                </div>
              </div>

              <div className="org-signature-box">
                <h3>Community Support Verification</h3>
                <p>
                  Some projects may require evidence of community support.
                  Where the applicable policy requires 50 signatures,
                  the organization must meet that requirement.
                </p>

                <label className="org-checkbox">
                  <input
                    type="checkbox"
                    checked={form.requiresFiftySignatures}
                    onChange={(e) =>
                      updateField("requiresFiftySignatures", e.target.checked)
                    }
                  />
                  <span>
                    This project is subject to the 50-signature requirement.
                  </span>
                </label>

                <div className="org-field">
                  <label>Number of Supporting Signatures Collected</label>
                  <input
                    type="number"
                    min="0"
                    value={form.supportSignatures}
                    onChange={(e) => updateField("supportSignatures", e.target.value)}
                    placeholder="Enter number of signatures"
                  />
                </div>

                {form.requiresFiftySignatures && (
                  <small className="org-signature-warning">
                    At least 50 signatures are required under this selected policy.
                  </small>
                )}
              </div>
            </section>
          )}

          {step === 5 && (
            <section className="org-section">
              <div className="org-section-heading">
                <CheckCircle2 size={22} />
                <div>
                  <h2>Supporting Documents</h2>
                  <p>Select documents that help verify your organization and project.</p>
                </div>
              </div>

              <div className="org-document-guide">
                <strong>Suggested supporting documents</strong>
                <ul>
                  <li>Organization registration certificate</li>
                  <li>Authorization letter or board approval</li>
                  <li>Project quotations and price estimates</li>
                  <li>Relevant project photographs or plans</li>
                  <li>Community support evidence, where applicable</li>
                </ul>
              </div>

              <div className="org-upload">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
                <p>Accepted formats: PDF, JPG, JPEG, PNG</p>
              </div>

              {files.length > 0 && (
                <div className="org-file-list">
                  <strong>Selected files</strong>

                  {files.map((file, index) => (
                    <div className="org-file" key={`${file}-${index}`}>
                      <span>{file}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setFiles((previous) =>
                            previous.filter((_, i) => i !== index)
                          )
                        }
                        aria-label={`Remove ${file}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="org-info-note">
                <strong>Demo limitation:</strong> This frontend saves
                selected filenames only. Actual files are not uploaded
                or securely stored. A backend upload service is required
                for real applications.
              </div>
            </section>
          )}

          {step === 6 && (
            <section className="org-section">
              <div className="org-section-heading">
                <CheckCircle2 size={22} />
                <div>
                  <h2>Review and Declaration</h2>
                  <p>Review your information before submitting.</p>
                </div>
              </div>

              <div className="org-review">
                <h3>Organization</h3>
                <p><strong>Name:</strong> {form.organizationName}</p>
                <p><strong>Registration:</strong> {form.registrationNumber}</p>
                <p><strong>Type:</strong> {form.organizationType}</p>
                <p><strong>Address:</strong> {form.organizationAddress}</p>

                <h3>Authorized Representative</h3>
                <p><strong>Name:</strong> {form.representativeName}</p>
                <p><strong>Position:</strong> {form.representativePosition}</p>
                <p><strong>Email:</strong> {form.representativeEmail}</p>

                <h3>Project</h3>
                <p><strong>Title:</strong> {form.projectTitle}</p>
                <p><strong>Location:</strong> {form.projectLocation}</p>
                <p><strong>Beneficiaries:</strong> {form.beneficiaryCount}</p>
                <p><strong>Timeline:</strong> {form.projectTimeline}</p>

                <h3>Budget and Funding</h3>
                <p>
                  <strong>Estimated budget:</strong>{" "}
                  {form.currency} {budgetTotal.toLocaleString("en-US")}
                </p>
                <p>
                  <strong>Requested amount:</strong>{" "}
                  {form.currency} {Number(form.requestedAmount || 0).toLocaleString("en-US")}
                </p>
                <p><strong>Budget items:</strong> {budgetItems.length}</p>

                <h3>Supporting Documents</h3>
                <p>{files.length} file(s) selected</p>
              </div>

              <label className="org-checkbox org-declaration">
                <input
                  type="checkbox"
                  checked={form.declaration}
                  onChange={(e) => updateField("declaration", e.target.checked)}
                />
                <span>
                  I confirm that I am authorized to submit this application
                  on behalf of the organization and that the information
                  provided is accurate and complete.
                </span>
              </label>
            </section>
          )}

          {error && <div className="org-error">{error}</div>}

          <div className="org-navigation">
            {step === 0 ? (
              <Link to="/start-fundraiser" className="org-secondary-button">
                <ArrowLeft size={17} />
                Back to Categories
              </Link>
            ) : (
              <button
                type="button"
                className="org-secondary-button"
                onClick={previousStep}
              >
                <ArrowLeft size={17} />
                Previous
              </button>
            )}

            {step < steps.length - 1 ? (
              <button
                type="button"
                className="org-primary-button"
                onClick={nextStep}
              >
                Continue
                <ArrowRight size={17} />
              </button>
            ) : (
              <button type="submit" className="org-primary-button">
                Submit Organization Application
                <CheckCircle2 size={18} />
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

export default OrganizationApplication;
