
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Plus,
  Trash2,
  Users,
} from "lucide-react";

type ApplicationType = "family" | "community";

interface BudgetItem {
  id: string;
  item: string;
  quantity: string;
  unitPrice: string;
}

interface FamilyCommunityForm {
  applicationType: ApplicationType;
  applicantName: string;
  email: string;
  phone: string;
  address: string;
  country: string;

  familyMembers: string;
  householdIncome: string;
  householdExpenses: string;
  familySituation: string;

  projectTitle: string;
  projectLocation: string;
  projectObjective: string;
  beneficiaryCount: string;
  projectTimeline: string;
  communitySupport: string;

  requestedAmount: string;
  currency: string;
  fundUsage: string;

  declaration: boolean;
}

interface FamilyCommunityDraft {
  form: FamilyCommunityForm;
  budgetItems: BudgetItem[];
  files: string[];
}

const DRAFT_KEY = "trustfund_family_community_draft";
const APPLICATIONS_KEY = "trustfund_applications";

const steps = [
  "Application Type",
  "Applicant",
  "Family / Project",
  "Financial",
  "Documents",
  "Review",
];

const initialForm: FamilyCommunityForm = {
  applicationType: "family",
  applicantName: "",
  email: "",
  phone: "",
  address: "",
  country: "Sri Lanka",

  familyMembers: "",
  householdIncome: "",
  householdExpenses: "",
  familySituation: "",

  projectTitle: "",
  projectLocation: "",
  projectObjective: "",
  beneficiaryCount: "",
  projectTimeline: "",
  communitySupport: "",

  requestedAmount: "",
  currency: "LKR",
  fundUsage: "",

  declaration: false,
};

const createBudgetItem = (): BudgetItem => ({
  id: crypto.randomUUID(),
  item: "",
  quantity: "1",
  unitPrice: "",
});

function loadDraft(): FamilyCommunityDraft {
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
    // Start a fresh draft if stored data is invalid.
  }

  return {
    form: initialForm,
    budgetItems: [createBudgetItem()],
    files: [],
  };
}

function FamilyCommunityApplication() {
  const [draft] = useState(loadDraft);

  const [form, setForm] = useState<FamilyCommunityForm>(draft.form);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(draft.budgetItems);
  const [files, setFiles] = useState<string[]>(draft.files);

  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [successReference, setSuccessReference] = useState("");

  const isFamily = form.applicationType === "family";

  const budgetTotal = budgetItems.reduce(
    (total, item) =>
      total +
      (Number(item.quantity) || 0) *
        (Number(item.unitPrice) || 0),
    0
  );

  useEffect(() => {
    const savedDraft: FamilyCommunityDraft = {
      form,
      budgetItems,
      files,
    };

    localStorage.setItem(DRAFT_KEY, JSON.stringify(savedDraft));
  }, [form, budgetItems, files]);

  const updateField = (
    name: keyof FamilyCommunityForm,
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
    if (step === 0 && !form.applicationType) {
      return "Please select Family or Community.";
    }

    if (step === 1) {
      if (
        !form.applicantName.trim() ||
        !form.email.trim() ||
        !form.phone.trim() ||
        !form.address.trim() ||
        !form.country.trim()
      ) {
        return "Please complete all applicant information.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        return "Please enter a valid email address.";
      }

      if (form.phone.replace(/\D/g, "").length < 7) {
        return "Please enter a valid phone number.";
      }
    }

    if (step === 2 && isFamily) {
      if (
        !form.familyMembers.trim() ||
        !form.householdIncome.trim() ||
        !form.householdExpenses.trim() ||
        !form.familySituation.trim()
      ) {
        return "Please complete all family and household information.";
      }
    }

    if (step === 2 && !isFamily) {
      if (
        !form.projectTitle.trim() ||
        !form.projectLocation.trim() ||
        !form.projectObjective.trim() ||
        !form.beneficiaryCount ||
        Number(form.beneficiaryCount) <= 0 ||
        !form.projectTimeline.trim()
      ) {
        return "Please complete all community project information.";
      }

      const incompleteBudget = budgetItems.some(
        (item) =>
          !item.item.trim() ||
          !item.quantity ||
          !item.unitPrice ||
          Number(item.quantity) <= 0 ||
          Number(item.unitPrice) < 0
      );

      if (incompleteBudget) {
        return "Please complete every budget item with a valid quantity and unit price.";
      }
    }

    if (step === 3) {
      if (
        !form.requestedAmount ||
        Number(form.requestedAmount) <= 0 ||
        !form.fundUsage.trim()
      ) {
        return "Please complete the requested amount and fund usage information.";
      }
    }

    if (step === 5 && !form.declaration) {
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
      const reference = `TF-FC-${crypto.randomUUID()}`;

      const application = {
        reference,
        applicationType: form.applicationType,

        applicant: {
          fullName: form.applicantName,
          email: form.email,
          phone: form.phone,
          country: form.country,
          address: form.address,
        },

        cause: {
          category: isFamily ? "Family Assistance" : "Community Project",
          title: isFamily
            ? "Family Assistance Application"
            : form.projectTitle,
          description: isFamily
            ? form.familySituation
            : form.projectObjective,
        },

        familyDetails: isFamily
          ? {
              familyMembers: form.familyMembers,
              householdIncome: form.householdIncome,
              householdExpenses: form.householdExpenses,
              familySituation: form.familySituation,
            }
          : null,

        projectDetails: !isFamily
          ? {
              title: form.projectTitle,
              location: form.projectLocation,
              objectives: form.projectObjective,
              beneficiaryCount: Number(form.beneficiaryCount),
              timeline: form.projectTimeline,
              communitySupport: form.communitySupport,

              budgetItems: budgetItems.map((item) => ({
                item: item.item,
                quantity: Number(item.quantity),
                unitPrice: Number(item.unitPrice),
                total:
                  Number(item.quantity) * Number(item.unitPrice),
              })),

              budgetTotal,
            }
          : null,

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
      <main className="family-community-page">
        <div className="fc-success-card">
          <div className="fc-success-icon">
            <CheckCircle2 size={48} />
          </div>

          <h1>Application Submitted!</h1>

          <p>
            Your {isFamily ? "family" : "community"} application has
            been saved for demonstration purposes.
          </p>

          <div className="fc-reference">
            <span>Application Reference</span>
            <strong>{successReference}</strong>
          </div>

          <p className="fc-success-note">
            Your application is currently pending review.
          </p>

          <Link to="/" className="fc-primary-button">
            Return to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="family-community-page">
      <div className="fc-container">
        <Link to="/start-fundraiser" className="fc-back-link">
          <ArrowLeft size={17} />
          Back to Fundraiser Categories
        </Link>

        <header className="fc-header">
          <span className="fc-eyebrow">
            TRUSTFUND FUNDRAISER APPLICATION
          </span>

          <h1>
            Family <span>or</span> Community
          </h1>

          <p>
            Complete the application step by step. Choose the category
            that matches your circumstances.
          </p>
        </header>

        <div className="fc-step-progress">
          <div className="fc-step-progress-top">
            <span>APPLICATION PROGRESS</span>
            <strong>STEP {step + 1} OF {steps.length}</strong>
          </div>

          <div className="fc-step-track">
            <div
              className="fc-step-fill"
              style={{
                width: `${((step + 1) / steps.length) * 100}%`,
              }}
            />
          </div>

          <div className="fc-step-labels">
            {steps.map((label, index) => (
              <div
                key={label}
                className={`fc-step-label ${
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

        <form className="fc-form" onSubmit={handleSubmit}>
          {step === 0 && (
            <section className="fc-section">
              <div className="fc-section-heading">
                <Users size={21} />
                <div>
                  <h2>Select Application Type</h2>
                  <p>Choose the category that describes your application.</p>
                </div>
              </div>

              <div className="fc-type-grid">
                <button
                  type="button"
                  className={`fc-type-card ${isFamily ? "selected" : ""}`}
                  onClick={() => updateField("applicationType", "family")}
                >
                  <HeartHandshake size={28} />
                  <strong>Family</strong>
                  <span>
                    Request assistance for your family or household.
                  </span>
                </button>

                <button
                  type="button"
                  className={`fc-type-card ${!isFamily ? "selected" : ""}`}
                  onClick={() => updateField("applicationType", "community")}
                >
                  <Users size={28} />
                  <strong>Community</strong>
                  <span>
                    Request funding for a project that benefits a community.
                  </span>
                </button>
              </div>
            </section>
          )}

          {step === 1 && (
            <section className="fc-section">
              <div className="fc-section-heading">
                <Users size={21} />
                <div>
                  <h2>Applicant Information</h2>
                  <p>Provide the details of the person submitting this application.</p>
                </div>
              </div>

              <div className="fc-grid">
                <div className="fc-field">
                  <label>Full Name *</label>
                  <input
                    value={form.applicantName}
                    onChange={(e) => updateField("applicantName", e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="fc-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="example@email.com"
                  />
                </div>

                <div className="fc-field">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="Enter your phone number"
                  />
                </div>

                <div className="fc-field">
                  <label>Country *</label>
                  <input
                    value={form.country}
                    onChange={(e) => updateField("country", e.target.value)}
                  />
                </div>

                <div className="fc-field fc-full">
                  <label>Residential Address *</label>
                  <textarea
                    rows={3}
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="Enter your full address"
                  />
                </div>
              </div>
            </section>
          )}

          {step === 2 && isFamily && (
            <section className="fc-section">
              <div className="fc-section-heading">
                <HeartHandshake size={21} />
                <div>
                  <h2>Family Circumstances</h2>
                  <p>
                    Help us understand your household and why assistance is needed.
                  </p>
                </div>
              </div>

              <div className="fc-grid">
                <div className="fc-field fc-full">
                  <label>Family Members *</label>
                  <textarea
                    rows={3}
                    value={form.familyMembers}
                    onChange={(e) => updateField("familyMembers", e.target.value)}
                    placeholder="Describe family members, their ages, and circumstances."
                  />
                </div>

                <div className="fc-field">
                  <label>Monthly Household Income *</label>
                  <input
                    value={form.householdIncome}
                    onChange={(e) => updateField("householdIncome", e.target.value)}
                    placeholder="e.g. LKR 45,000"
                  />
                </div>

                <div className="fc-field">
                  <label>Monthly Household Expenses *</label>
                  <input
                    value={form.householdExpenses}
                    onChange={(e) => updateField("householdExpenses", e.target.value)}
                    placeholder="e.g. LKR 60,000"
                  />
                </div>

                <div className="fc-field fc-full">
                  <label>Family Situation and Reason for Assistance *</label>
                  <textarea
                    rows={5}
                    value={form.familySituation}
                    onChange={(e) => updateField("familySituation", e.target.value)}
                    placeholder="Explain your family's current situation and why assistance is needed."
                  />
                </div>
              </div>
            </section>
          )}

          {step === 2 && !isFamily && (
            <section className="fc-section">
              <div className="fc-section-heading">
                <Users size={21} />
                <div>
                  <h2>Community Project Details</h2>
                  <p>Explain the project and how it will benefit the community.</p>
                </div>
              </div>

              <div className="fc-grid">
                <div className="fc-field">
                  <label>Project Title *</label>
                  <input
                    value={form.projectTitle}
                    onChange={(e) => updateField("projectTitle", e.target.value)}
                    placeholder="e.g. Clean Water for Our Village"
                  />
                </div>

                <div className="fc-field">
                  <label>Project Location *</label>
                  <input
                    value={form.projectLocation}
                    onChange={(e) => updateField("projectLocation", e.target.value)}
                    placeholder="Village, town, district"
                  />
                </div>

                <div className="fc-field">
                  <label>Number of Expected Beneficiaries *</label>
                  <input
                    type="number"
                    min="1"
                    value={form.beneficiaryCount}
                    onChange={(e) => updateField("beneficiaryCount", e.target.value)}
                    placeholder="e.g. 250"
                  />
                </div>

                <div className="fc-field">
                  <label>Project Timeline *</label>
                  <input
                    value={form.projectTimeline}
                    onChange={(e) => updateField("projectTimeline", e.target.value)}
                    placeholder="e.g. 3 months"
                  />
                </div>

                <div className="fc-field fc-full">
                  <label>Project Objectives and Description *</label>
                  <textarea
                    rows={5}
                    value={form.projectObjective}
                    onChange={(e) => updateField("projectObjective", e.target.value)}
                    placeholder="Describe the problem, proposed solution, and expected benefits."
                  />
                </div>
              </div>

              <div className="fc-budget">
                <div className="fc-budget-heading">
                  <div>
                    <h3>Project Budget Breakdown</h3>
                    <p>
                      List the materials, services, and expenses required.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="fc-add-button"
                    onClick={addBudgetItem}
                  >
                    <Plus size={16} />
                    Add Item
                  </button>
                </div>

                {budgetItems.map((item, index) => {
                  const total =
                    (Number(item.quantity) || 0) *
                    (Number(item.unitPrice) || 0);

                  return (
                    <div className="fc-budget-row" key={item.id}>
                      <div className="fc-field">
                        <label>Item {index + 1}</label>
                        <input
                          value={item.item}
                          onChange={(e) => updateBudgetItem(item.id, "item", e.target.value)}
                          placeholder="e.g. Water pipes"
                        />
                      </div>

                      <div className="fc-field">
                        <label>Quantity</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateBudgetItem(item.id, "quantity", e.target.value)}
                        />
                      </div>

                      <div className="fc-field">
                        <label>Unit Price</label>
                        <input
                          type="number"
                          min="0"
                          value={item.unitPrice}
                          onChange={(e) => updateBudgetItem(item.id, "unitPrice", e.target.value)}
                          placeholder="Price per unit"
                        />
                      </div>

                      <div className="fc-item-total">
                        <span>Item Total</span>
                        <strong>
                          {form.currency} {total.toLocaleString("en-US")}
                        </strong>
                      </div>

                      <button
                        type="button"
                        className="fc-remove-button"
                        onClick={() => removeBudgetItem(item.id)}
                        disabled={budgetItems.length === 1}
                        aria-label={`Remove budget item ${index + 1}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  );
                })}

                <div className="fc-budget-total">
                  <span>Estimated Project Budget</span>
                  <strong>
                    {form.currency}{" "}
                    {budgetTotal.toLocaleString("en-US", {
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </div>
              </div>

              <div className="fc-field fc-community-support">
                <label>Community Support or Permissions (Optional)</label>
                <textarea
                  rows={3}
                  value={form.communitySupport}
                  onChange={(e) => updateField("communitySupport", e.target.value)}
                  placeholder="Describe community support, approvals, permissions, or arrangements already obtained."
                />
                <small>
                  Supporting evidence can be provided. This form does not
                  impose a fixed signature requirement.
                </small>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="fc-section">
              <div className="fc-section-heading">
                <HeartHandshake size={21} />
                <div>
                  <h2>Financial Information</h2>
                  <p>Tell us how much funding you are requesting.</p>
                </div>
              </div>

              <div className="fc-grid">
                <div className="fc-field">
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

                <div className="fc-field">
                  <label>Requested Amount *</label>
                  <input
                    type="number"
                    min="1"
                    value={form.requestedAmount}
                    onChange={(e) => updateField("requestedAmount", e.target.value)}
                    placeholder="Enter requested amount"
                  />
                </div>

                <div className="fc-field fc-full">
                  <label>How Will the Funds Be Used? *</label>
                  <textarea
                    rows={4}
                    value={form.fundUsage}
                    onChange={(e) => updateField("fundUsage", e.target.value)}
                    placeholder="Explain how the requested funds will be spent."
                  />
                </div>
              </div>
            </section>
          )}

          {step === 4 && (
            <section className="fc-section">
              <div className="fc-section-heading">
                <CheckCircle2 size={21} />
                <div>
                  <h2>Supporting Documents</h2>
                  <p>Select relevant evidence to support your application.</p>
                </div>
              </div>

              <div className="fc-document-guide">
                <strong>Suggested supporting evidence</strong>
                <ul>
                  {isFamily ? (
                    <>
                      <li>Household income or expense evidence</li>
                      <li>Relevant medical, education, or other assistance records</li>
                      <li>Documents supporting the family's circumstances</li>
                    </>
                  ) : (
                    <>
                      <li>Project photographs or plans</li>
                      <li>Supplier quotations and price estimates</li>
                      <li>Local permissions or community support evidence</li>
                    </>
                  )}
                </ul>
              </div>

              <div className="fc-upload">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
                <p>Accepted formats: PDF, JPG, JPEG, PNG</p>
              </div>

              {files.length > 0 && (
                <div className="fc-file-list">
                  <strong>Selected files</strong>

                  {files.map((file, index) => (
                    <div className="fc-file" key={`${file}-${index}`}>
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

              <div className="fc-info-note">
                <strong>Demo limitation:</strong> This frontend saves
                selected filenames only. Actual documents are not uploaded
                or securely stored. A backend upload service is required
                for real applications. Do not select sensitive real documents
                for this demonstration.
              </div>
            </section>
          )}

          {step === 5 && (
            <section className="fc-section">
              <div className="fc-section-heading">
                <CheckCircle2 size={21} />
                <div>
                  <h2>Review and Declaration</h2>
                  <p>Review your information before submitting.</p>
                </div>
              </div>

              <div className="fc-review">
                <h3>Application Type</h3>
                <p>{isFamily ? "Family Assistance" : "Community Project"}</p>

                <h3>Applicant Information</h3>
                <p><strong>Name:</strong> {form.applicantName}</p>
                <p><strong>Email:</strong> {form.email}</p>
                <p><strong>Phone:</strong> {form.phone}</p>
                <p><strong>Country:</strong> {form.country}</p>
                <p><strong>Address:</strong> {form.address}</p>

                {isFamily ? (
                  <>
                    <h3>Family Circumstances</h3>
                    <p><strong>Family Members:</strong> {form.familyMembers}</p>
                    <p><strong>Monthly Income:</strong> {form.householdIncome}</p>
                    <p><strong>Monthly Expenses:</strong> {form.householdExpenses}</p>
                    <p><strong>Situation:</strong> {form.familySituation}</p>
                  </>
                ) : (
                  <>
                    <h3>Community Project</h3>
                    <p><strong>Title:</strong> {form.projectTitle}</p>
                    <p><strong>Location:</strong> {form.projectLocation}</p>
                    <p><strong>Beneficiaries:</strong> {form.beneficiaryCount}</p>
                    <p><strong>Timeline:</strong> {form.projectTimeline}</p>
                    <p><strong>Objectives:</strong> {form.projectObjective}</p>
                    <p><strong>Budget Items:</strong> {budgetItems.length}</p>
                    <p>
                      <strong>Estimated Project Budget:</strong>{" "}
                      {form.currency} {budgetTotal.toLocaleString("en-US")}
                    </p>
                  </>
                )}

                <h3>Financial Information</h3>
                <p>
                  <strong>Requested Amount:</strong>{" "}
                  {form.currency}{" "}
                  {Number(form.requestedAmount || 0).toLocaleString("en-US")}
                </p>
                <p><strong>Fund Usage:</strong> {form.fundUsage}</p>

                <h3>Supporting Documents</h3>
                <p>{files.length} file(s) selected</p>
              </div>

              <label className="fc-declaration">
                <input
                  type="checkbox"
                  checked={form.declaration}
                  onChange={(e) => updateField("declaration", e.target.checked)}
                />
                <span>
                  I confirm that the information provided in this application
                  is accurate and complete to the best of my knowledge.
                </span>
              </label>
            </section>
          )}

          {error && <div className="fc-error">{error}</div>}

          <div className="fc-navigation">
            {step === 0 ? (
              <Link to="/start-fundraiser" className="fc-secondary-button">
                <ArrowLeft size={17} />
                Back to Categories
              </Link>
            ) : (
              <button
                type="button"
                className="fc-secondary-button"
                onClick={previousStep}
              >
                <ArrowLeft size={17} />
                Previous
              </button>
            )}

            {step < steps.length - 1 ? (
              <button
                type="button"
                className="fc-primary-button"
                onClick={nextStep}
              >
                Continue
                <ArrowRight size={17} />
              </button>
            ) : (
              <button type="submit" className="fc-primary-button">
                Submit Application
                <CheckCircle2 size={18} />
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

export default FamilyCommunityApplication;
