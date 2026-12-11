
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  UserRound,
  HeartHandshake,
} from "lucide-react";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type ApplicationForm = {
  applyingFor: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  address: string;
  beneficiaryName: string;
  beneficiaryRelationship: string;
  beneficiaryContact: string;
  category: string;
  causeTitle: string;
  story: string;
  medicalProvider: string;
  treatmentEstimate: string;
  educationInstitution: string;
  educationExpenses: string;
  requestedAmount: string;
  currency: string;
  fundUsage: string;
  declaration: boolean;
};

type SavedDraft = {
  form: ApplicationForm;
  step: number;
  completedSteps: number;
  supportingFileNames: string[];
};

// --------------------------------------------------
// INITIAL FORM
// --------------------------------------------------

const initialForm: ApplicationForm = {
  applyingFor: "myself",
  fullName: "",
  email: "",
  phone: "",
  country: "",
  address: "",
  beneficiaryName: "",
  beneficiaryRelationship: "",
  beneficiaryContact: "",
  category: "",
  causeTitle: "",
  story: "",
  medicalProvider: "",
  treatmentEstimate: "",
  educationInstitution: "",
  educationExpenses: "",
  requestedAmount: "",
  currency: "LKR",
  fundUsage: "",
  declaration: false,
};

const steps = [
  "Applicant",
  "Beneficiary",
  "Fundraising Cause",
  "Financial Details",
  "Supporting Evidence",
  "Review",
];

const DRAFT_KEY = "trustfund_individual_application_draft";

// --------------------------------------------------
// COUNTRY OPTIONS
// --------------------------------------------------

const countryOptions = [
  { code: "LK", name: "Sri Lanka", callingCode: "+94" },
  { code: "IN", name: "India", callingCode: "+91" },
  { code: "US", name: "United States", callingCode: "+1" },
  { code: "GB", name: "United Kingdom", callingCode: "+44" },
  { code: "CA", name: "Canada", callingCode: "+1" },
  { code: "AU", name: "Australia", callingCode: "+61" },
  { code: "NZ", name: "New Zealand", callingCode: "+64" },
  { code: "AE", name: "United Arab Emirates", callingCode: "+971" },
  { code: "SA", name: "Saudi Arabia", callingCode: "+966" },
  { code: "QA", name: "Qatar", callingCode: "+974" },
  { code: "KW", name: "Kuwait", callingCode: "+965" },
  { code: "SG", name: "Singapore", callingCode: "+65" },
  { code: "MY", name: "Malaysia", callingCode: "+60" },
  { code: "JP", name: "Japan", callingCode: "+81" },
  { code: "CN", name: "China", callingCode: "+86" },
  { code: "DE", name: "Germany", callingCode: "+49" },
  { code: "FR", name: "France", callingCode: "+33" },
  { code: "IT", name: "Italy", callingCode: "+39" },
  { code: "ES", name: "Spain", callingCode: "+34" },
  { code: "ZA", name: "South Africa", callingCode: "+27" },
  { code: "BD", name: "Bangladesh", callingCode: "+880" },
  { code: "PK", name: "Pakistan", callingCode: "+92" },
  { code: "NP", name: "Nepal", callingCode: "+977" },
  { code: "MV", name: "Maldives", callingCode: "+960" },
].sort((a, b) => a.name.localeCompare(b.name));

const getCountryName = (code: string) =>
  countryOptions.find((country) => country.code === code)?.name || code;

const getCallingCode = (code: string) =>
  countryOptions.find((country) => country.code === code)?.callingCode || "";

// --------------------------------------------------
// BASIC VALIDATION
// --------------------------------------------------

const isValidPersonName = (value: string) =>
  /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u.test(value.trim());

const isValidEmail = (value: string) =>
  /^[^\s@]+@[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?)*\.[A-Z]{2,}$/i.test(
    value.trim()
  );

// Basic international phone number length check.
// This does not verify every country's specific numbering rules.
const isValidBasicPhoneNumber = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
};

const formatPhoneNumber = (value: string, country: string) => {
  const callingCode = getCallingCode(country);
  const phone = value.trim();

  if (!phone) return "";

  // Avoid adding the calling code twice if the user entered it.
  if (phone.startsWith("+")) {
    return phone;
  }

  const digits = phone.replace(/\D/g, "");
  const callingDigits = callingCode.replace(/\D/g, "");

  if (callingDigits && digits.startsWith(callingDigits)) {
    return `+${digits}`;
  }

  return callingCode ? `${callingCode} ${phone}` : phone;
};

// --------------------------------------------------
// DRAFT MANAGEMENT
// --------------------------------------------------

const loadDraft = (): SavedDraft | null => {
  try {
    const saved = localStorage.getItem(DRAFT_KEY);

    if (!saved) return null;

    const parsed = JSON.parse(saved) as SavedDraft;

    if (!parsed || !parsed.form || typeof parsed.form !== "object") {
      return null;
    }

    return {
      form: { ...initialForm, ...parsed.form },
      step: Math.min(
        Math.max(Number(parsed.step) || 0, 0),
        steps.length - 1
      ),
      completedSteps: Math.min(
        Math.max(Number(parsed.completedSteps) || 0, 0),
        steps.length
      ),
      supportingFileNames: Array.isArray(parsed.supportingFileNames)
        ? parsed.supportingFileNames.filter(
            (name): name is string => typeof name === "string"
          )
        : [],
    };
  } catch {
    return null;
  }
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

function IndividualApplication() {

  const [initialDraft] = useState<SavedDraft | null>(() => loadDraft());

  const [step, setStep] = useState(initialDraft?.step ?? 0);

  const [completedSteps, setCompletedSteps] = useState(
    initialDraft?.completedSteps ?? 0
  );

  const [form, setForm] = useState<ApplicationForm>(
    initialDraft?.form ?? initialForm
  );

  const [fileNames, setFileNames] = useState<string[]>(
    initialDraft?.supportingFileNames ?? []
  );

  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // --------------------------------------------------
  // AUTOMATIC DRAFT SAVING
  // --------------------------------------------------

  useEffect(() => {
    if (submitted) return;

    const hasEnteredInformation =
      Object.entries(form).some(
        ([key, value]) =>
          !["applyingFor", "currency", "declaration"].includes(key) &&
          typeof value === "string" &&
          value.trim() !== ""
      ) || fileNames.length > 0;

    try {
      if (!hasEnteredInformation) {
        localStorage.removeItem(DRAFT_KEY);
        return;
      }

      const draft: SavedDraft = {
        form,
        step,
        completedSteps,
        supportingFileNames: fileNames,
      };

      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // The application remains usable if storage is unavailable.
    }
  }, [form, step, completedSteps, fileNames, submitted]);

  // --------------------------------------------------
  // HANDLE INPUT CHANGES
  // --------------------------------------------------

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => {
      const updated = { ...previous };
      delete updated[name];
      return updated;
    });
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];

    const validFiles = files.filter((file) => {
      const fileName = file.name.toLowerCase();
      return allowedExtensions.some((extension) =>
        fileName.endsWith(extension)
      );

      setErrors((previous) => {
        const updated = { ...previous };
        delete updated.files;
        return updated;
      });


    });

    if (validFiles.length !== files.length) {
      alert("Only PDF, JPG and PNG files are allowed.");
    }

    setFileNames(validFiles.map((file) => file.name));
  };

  // --------------------------------------------------
  // STEP VALIDATION
  // --------------------------------------------------

  const nextStep = () => {
    const newErrors: Record<string, string> = {};

    // STEP 1: APPLICANT
    if (step === 0) {
      if (!form.fullName.trim()) {
        newErrors.fullName = "Please enter your full name.";
      } else if (!isValidPersonName(form.fullName)) {
        newErrors.fullName =
          "Use letters only. Spaces, hyphens and apostrophes are allowed.";
      }

      if (!form.email.trim()) {
        newErrors.email = "Please enter your email address.";
      } else if (!isValidEmail(form.email)) {
        newErrors.email =
          "Enter a valid email address, such as name@example.com.";
      }

      if (!form.country) {
        newErrors.country = "Please select your country.";
      }

      if (!form.phone.trim()) {
        newErrors.phone = "Please enter your phone number.";
      } else if (!isValidBasicPhoneNumber(form.phone)) {
        newErrors.phone =
          "Enter a phone number containing 7 to 15 digits.";
      }

      if (!form.address.trim()) {
        newErrors.address = "Please enter your residential address.";
      }
    }

    // STEP 2: BENEFICIARY
    if (step === 1 && form.applyingFor === "someone") {
      if (!form.beneficiaryName.trim()) {
        newErrors.beneficiaryName =
          "Please enter the beneficiary's name.";
      } else if (!isValidPersonName(form.beneficiaryName)) {
        newErrors.beneficiaryName =
          "Use letters only. Spaces, hyphens and apostrophes are allowed.";
      }

      if (!form.beneficiaryRelationship.trim()) {
        newErrors.beneficiaryRelationship =
          "Please select your relationship.";
      }

      if (
        form.beneficiaryContact.trim() &&
        !isValidBasicPhoneNumber(form.beneficiaryContact)
      ) {
        newErrors.beneficiaryContact =
          "Enter a phone number containing 7 to 15 digits.";
      }
    }

    // STEP 3: FUNDRAISING CAUSE
    if (step === 2) {
      if (!form.category) {
        newErrors.category = "Please select a category.";
      }

      if (!form.causeTitle.trim()) {
        newErrors.causeTitle = "Please enter a campaign title.";
      }

      if (!form.story.trim()) {
        newErrors.story = "Please explain your situation.";
      }

      if (
        form.category === "Medical Assistance" &&
        !form.medicalProvider.trim()
      ) {
        newErrors.medicalProvider =
          "Please provide the hospital or medical provider.";
      }

      if (
        form.category === "Medical Assistance" &&
        !form.treatmentEstimate.trim()
      ) {
        newErrors.treatmentEstimate =
          "Please provide the estimated treatment cost.";
      }

      if (
        form.category === "Education" &&
        !form.educationInstitution.trim()
      ) {
        newErrors.educationInstitution =
          "Please provide the educational institution.";
      }

      if (
        form.category === "Education" &&
        !form.educationExpenses.trim()
      ) {
        newErrors.educationExpenses =
          "Please explain the educational expenses.";
      }

    }

    // STEP 4: FINANCIAL DETAILS
    if (step === 3) {
      if (
        !form.requestedAmount ||
        !Number.isFinite(Number(form.requestedAmount)) ||
        Number(form.requestedAmount) <= 0
      ) {
        newErrors.requestedAmount =
          "Enter an amount greater than zero.";
      }

      if (!form.fundUsage.trim()) {
        newErrors.fundUsage =
          "Please explain how the funds will be used.";
      }

    }
    // STEP 5: SUPPORTING EVIDENCE
    if (step === 4) {
      if (fileNames.length === 0) {
        newErrors.files =
          "Please upload at least one supporting document before continuing.";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      alert(
        "Please correct the highlighted information before continuing."
      );
      return;
    }

    setErrors({});

    // Progress increases only after a step is successfully completed.
    // Moving backwards never decreases completed progress.
    setCompletedSteps((previous) =>
      Math.max(previous, step + 1)
    );

    setStep((previous) =>
      Math.min(previous + 1, steps.length - 1)
    );
  };

  const previousStep = () => {
    setStep((previous) => Math.max(previous - 1, 0));
  };

  // --------------------------------------------------
  // SUBMIT APPLICATION
  // --------------------------------------------------

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting || submitted) {
      return;
    }

    setIsSubmitting(true);

    if (!form.declaration) {
      alert("Please confirm the declaration before submitting.");
      return;
    }

    const applicationReference = `TF-APP-${Date.now()}`;

    const applicantPhone = formatPhoneNumber(
      form.phone,
      form.country
    );

    const beneficiaryPhone =
      form.applyingFor === "myself"
        ? applicantPhone
        : form.beneficiaryContact.trim()
        ? formatPhoneNumber(form.beneficiaryContact, form.country)
        : "";

    const beneficiary =
      form.applyingFor === "myself"
        ? {
            fullName: form.fullName,
            relationship: "Self",
            contact: applicantPhone,
            country: getCountryName(form.country),
          }
        : {
            fullName: form.beneficiaryName,
            relationship: form.beneficiaryRelationship,
            contact: beneficiaryPhone,
            country: getCountryName(form.country),
          };

    const application = {
      reference: applicationReference,

      applicant: {
        fullName: form.fullName,
        email: form.email,
        phone: applicantPhone,
        country: getCountryName(form.country),
        countryCode: form.country,
        address: form.address,
      },

      beneficiary,

      applyingFor: form.applyingFor,

      cause: {
        category: form.category,
        title: form.causeTitle,
        story: form.story,
        medicalProvider: form.medicalProvider,
        treatmentEstimate: form.treatmentEstimate,
        educationInstitution: form.educationInstitution,
        educationExpenses: form.educationExpenses,
      },

      financialDetails: {
        requestedAmount: Number(form.requestedAmount),
        currency: form.currency,
        fundUsage: form.fundUsage,
      },

      supportingFileNames: fileNames,

      status: "pending_review_demo",
      submittedAt: new Date().toISOString(),
    };

    try {
      const savedApplications = JSON.parse(
        localStorage.getItem("trustfund_applications") || "[]"
      );

      if (!Array.isArray(savedApplications)) {
        throw new Error("Invalid application storage");
      }

      savedApplications.push(application);

      localStorage.setItem(
        "trustfund_applications",
        JSON.stringify(savedApplications)
      );

      localStorage.removeItem(DRAFT_KEY);

      setReference(applicationReference);
      setCompletedSteps(steps.length);
      setSubmitted(true);
    } catch {
      alert(
        "Unable to save this demonstration application in your browser."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // --------------------------------------------------
  // SUCCESS SCREEN
  // --------------------------------------------------

  if (submitted) {
    return (
      <main className="individual-application-page">
        <section className="application-success">
          <CheckCircle2 size={65} />

          <span className="application-eyebrow">
            APPLICATION RECORDED
          </span>

          <h1>Thank you for taking the first step.</h1>

          <p>
            Your individual fundraiser application has been saved in this
            demonstration of TrustFund.
          </p>

          <div className="application-reference">
            <span>APPLICATION REFERENCE</span>
            <strong>{reference}</strong>
          </div>

          <div className="application-pending">
            <ShieldCheck size={22} />

            <div>
              <strong>Pending Review</strong>

              <p>
                This is a demonstration record. No administrator has
                reviewed or approved this application.
              </p>
            </div>
          </div>

          <Link
            to="/start-fundraiser"
            className="application-primary-button"
          >
            Back to Start a Fundraiser
          </Link>
        </section>
      </main>
    );
  }

  // --------------------------------------------------
  // MAIN APPLICATION UI
  // --------------------------------------------------

  return (
    <main className="individual-application-page">
      <div className="application-container">

        <Link
          to="/start-fundraiser"
          className="application-back-link"
        >
          <ArrowLeft size={17} />
          Back to applicant selection
        </Link>

        <header className="application-header">
          <span className="application-eyebrow">
            <HeartHandshake size={16} />
            INDIVIDUAL FUNDRAISER APPLICATION
          </span>

          <h1>
            Let's get to know your <span>cause.</span>
          </h1>

          <p>
            Complete the following steps to tell us about your fundraising
            request. You can review your information before submitting.
          </p>
        </header>

        {initialDraft && (
          <div className="application-info-note">
            Your saved draft has been restored. You can continue where you
            left off.
          </div>
        )}

        <p className="application-small-note">
          This demonstration saves your unfinished application in this
          browser only. Do not enter real sensitive personal or medical
          information.
        </p>

        {/* PROGRESS INDICATOR */}

        <div className="application-progress">
          <div className="application-progress-top">
            <span>
              STEP {step + 1} OF {steps.length}
            </span>

            <span>
              {Math.round((completedSteps / steps.length) * 100)}%
              completed
            </span>
          </div>

          <div className="application-progress-track">
            <div
              className="application-progress-fill"
              style={{
                width: `${(completedSteps / steps.length) * 100}%`,
              }}
            />
          </div>

          <div className="application-step-labels">
            {steps.map((item, index) => (
              <span
                key={item}
                className={
                  index < completedSteps
                    ? "application-step-active"
                    : ""
                }
              >
                {index + 1}. {item}
              </span>
            ))}
          </div>
        </div>

        <form
          className="application-form"
          onSubmit={handleSubmit}
        >

          {/* STEP 1: APPLICANT */}

          {step === 0 && (
            <section className="application-section">

              <div className="application-section-heading">
                <UserRound size={25} />

                <div>
                  <h2>Applicant Information</h2>
                  <p>
                    Tell us who is submitting this application.
                  </p>
                </div>
              </div>

              <label className="application-field">
                Full Name *

                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  aria-invalid={Boolean(errors.fullName)}
                />

                {errors.fullName && (
                  <small className="application-validation-error">
                    {errors.fullName}
                  </small>
                )}
              </label>

              <div className="application-two-columns">

                <label className="application-field">
                  Email Address *

                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    required
                    aria-invalid={Boolean(errors.email)}
                  />

                  {errors.email && (
                    <small className="application-validation-error">
                      {errors.email}
                    </small>
                  )}
                </label>

                <label className="application-field">
                  Phone Number *

                  <div className="application-phone-input">
                    <span>
                      {getCallingCode(form.country) || "Code"}
                    </span>

                    <input
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Enter national number"
                      required
                      aria-invalid={Boolean(errors.phone)}
                    />
                  </div>

                  {errors.phone && (
                    <small className="application-validation-error">
                      {errors.phone}
                    </small>
                  )}
                </label>

              </div>

              <label className="application-field">
                Country *

                <select
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.country)}
                >
                  <option value="">Select your country</option>

                  {countryOptions.map((country) => (
                    <option
                      key={country.code}
                      value={country.code}
                    >
                      {country.name} ({country.callingCode})
                    </option>
                  ))}
                </select>

                {errors.country && (
                  <small className="application-validation-error">
                    {errors.country}
                  </small>
                )}
              </label>

              <label className="application-field">
                Residential Address *

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter your residential address"
                  rows={3}
                  required
                  aria-invalid={Boolean(errors.address)}
                />

                {errors.address && (
                  <small className="application-validation-error">
                    {errors.address}
                  </small>
                )}
              </label>

              <div className="application-question">
                <h3>Who are you raising funds for?</h3>

                <label className="application-choice">
                  <input
                    type="radio"
                    name="applyingFor"
                    value="myself"
                    checked={form.applyingFor === "myself"}
                    onChange={handleChange}
                  />

                  <span>
                    <strong>Myself</strong>
                    <small>
                      I am the person who needs assistance.
                    </small>
                  </span>
                </label>

                <label className="application-choice">
                  <input
                    type="radio"
                    name="applyingFor"
                    value="someone"
                    checked={form.applyingFor === "someone"}
                    onChange={handleChange}
                  />

                  <span>
                    <strong>Someone else</strong>
                    <small>
                      I am applying on behalf of another person.
                    </small>
                  </span>
                </label>
              </div>

            </section>
          )}

          {/* STEP 2: BENEFICIARY */}

          {step === 1 && (
            <section className="application-section">

              <div className="application-section-heading">
                <HeartHandshake size={25} />

                <div>
                  <h2>Beneficiary Information</h2>
                  <p>
                    Tell us who will receive the assistance.
                  </p>
                </div>
              </div>

              {form.applyingFor === "myself" ? (
                <div className="application-self-notice">
                  <CheckCircle2 size={25} />

                  <div>
                    <strong>
                      You are the applicant and beneficiary.
                    </strong>

                    <p>
                      Your applicant information will also be used as your
                      beneficiary information. You do not need to enter it
                      again.
                    </p>

                    <p>
                      Applicant: <strong>{form.fullName}</strong>
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="application-info-note">
                    Please provide the details of the person who will
                    receive the assistance.
                  </div>

                  <label className="application-field">
                    Beneficiary's Full Name *

                    <input
                      name="beneficiaryName"
                      value={form.beneficiaryName}
                      onChange={handleChange}
                      placeholder="Enter beneficiary's full name"
                      required
                      aria-invalid={Boolean(errors.beneficiaryName)}
                    />

                    {errors.beneficiaryName && (
                      <small className="application-validation-error">
                        {errors.beneficiaryName}
                      </small>
                    )}
                  </label>

                  <label className="application-field">
                    Your Relationship to the Beneficiary *

                    <select
                      name="beneficiaryRelationship"
                      value={form.beneficiaryRelationship}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select relationship</option>
                      <option value="Parent">Parent</option>
                      <option value="Child">Child</option>
                      <option value="Sibling">Sibling</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Relative">Other relative</option>
                      <option value="Friend">Friend</option>
                      <option value="Caregiver">Caregiver</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>

                  <label className="application-field">
                    Beneficiary Contact Number (if available)

                    <input
                      name="beneficiaryContact"
                      type="tel"
                      inputMode="tel"
                      value={form.beneficiaryContact}
                      onChange={handleChange}
                      placeholder="Enter contact number"
                      aria-invalid={Boolean(errors.beneficiaryContact)}
                    />

                    {errors.beneficiaryContact && (
                      <small className="application-validation-error">
                        {errors.beneficiaryContact}
                      </small>
                    )}
                  </label>
                </>
              )}

            </section>
          )}

          {/* STEP 3: FUNDRAISING CAUSE */}

          {step === 2 && (
            <section className="application-section">

              <div className="application-section-heading">
                <HeartHandshake size={25} />

                <div>
                  <h2>Fundraising Cause</h2>
                  <p>
                    Explain why you need financial assistance.
                  </p>
                </div>
              </div>

              <label className="application-field">
                Fundraising Category *

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.category)}
                >
                  <option value="">Select a category</option>
                  <option value="Medical Assistance">
                    Medical Assistance
                  </option>
                  <option value="Education">Education</option>
                  <option value="Emergency Support">
                    Emergency Support
                  </option>
                  <option value="Essential Needs">
                    Essential Needs
                  </option>
                  <option value="Other">Other</option>
                </select>

                {errors.category && (
                  <small className="application-validation-error">
                    {errors.category}
                  </small>
                )}
              </label>

              <label className="application-field">
                Campaign Title *

                <input
                  name="causeTitle"
                  value={form.causeTitle}
                  onChange={handleChange}
                  placeholder="Give your fundraising request a clear title"
                  required
                  aria-invalid={Boolean(errors.causeTitle)}
                />

                {errors.causeTitle && (
                  <small className="application-validation-error">
                    {errors.causeTitle}
                  </small>
                )}
              </label>

              <label className="application-field">
                Explain Your Situation *

                <textarea
                  name="story"
                  value={form.story}
                  onChange={handleChange}
                  placeholder="Explain your circumstances and why assistance is needed..."
                  rows={6}
                  required
                  aria-invalid={Boolean(errors.story)}
                />

                {errors.story && (
                  <small className="application-validation-error">
                    {errors.story}
                  </small>
                )}
              </label>

              {form.category === "Medical Assistance" && (
                <div className="application-conditional-fields">
                  <h3>Medical Information</h3>

                  <p>
                    Provide the relevant treatment information. Avoid
                    including unnecessary private medical details.
                  </p>

                  <label className="application-field">
                    Hospital or Medical Provider *

                    <input
                      name="medicalProvider"
                      value={form.medicalProvider}
                      onChange={handleChange}
                      placeholder="Enter hospital or medical provider"
                      aria-invalid={Boolean(errors.medicalProvider)}
                    />

                    {errors.medicalProvider && (
                      <small className="application-validation-error">
                        {errors.medicalProvider}
                      </small>
                    )}
                  </label>

                  <label className="application-field">
                    Estimated Treatment Cost *

                    <input
                      name="treatmentEstimate"
                      value={form.treatmentEstimate}
                      onChange={handleChange}
                      placeholder="Enter estimated treatment cost"
                      aria-invalid={Boolean(errors.treatmentEstimate)}
                    />

                    {errors.treatmentEstimate && (
                      <small className="application-validation-error">
                        {errors.treatmentEstimate}
                      </small>
                    )}
                  </label>
                </div>
              )}

              {form.category === "Education" && (
                <div className="application-conditional-fields">
                  <h3>Education Information</h3>

                  <label className="application-field">
                    School or Educational Institution *

                    <input
                      name="educationInstitution"
                      value={form.educationInstitution}
                      onChange={handleChange}
                      placeholder="Enter institution name"
                      aria-invalid={Boolean(errors.educationInstitution)}
                    />

                    {errors.educationInstitution && (
                      <small className="application-validation-error">
                        {errors.educationInstitution}
                      </small>
                    )}
                  </label>

                  <label className="application-field">
                    Explain Educational Expenses *

                    <textarea
                      name="educationExpenses"
                      value={form.educationExpenses}
                      onChange={handleChange}
                      placeholder="Tuition, books, equipment, transport, etc."
                      rows={3}
                      aria-invalid={Boolean(errors.educationExpenses)}
                    />

                    {errors.educationExpenses && (
                      <small className="application-validation-error">
                        {errors.educationExpenses}
                      </small>
                    )}
                  </label>
                </div>
              )}

            </section>
          )}

          {/* STEP 4: FINANCIAL DETAILS */}

          {step === 3 && (
            <section className="application-section">

              <div className="application-section-heading">
                <HeartHandshake size={25} />

                <div>
                  <h2>Financial Requirements</h2>
                  <p>
                    Explain how much funding is needed and how it will be used.
                  </p>
                </div>
              </div>

              <div className="application-two-columns">

                <label className="application-field">
                  Requested Amount *

                  <input
                    name="requestedAmount"
                    type="number"
                    min="1"
                    value={form.requestedAmount}
                    onChange={handleChange}
                    placeholder="Enter amount"
                    required
                    aria-invalid={Boolean(errors.requestedAmount)}
                  />

                  {errors.requestedAmount && (
                    <small className="application-validation-error">
                      {errors.requestedAmount}
                    </small>
                  )}
                </label>

                <label className="application-field">
                  Currency *

                  <select
                    name="currency"
                    value={form.currency}
                    onChange={handleChange}
                  >
                    <option value="LKR">LKR — Sri Lankan Rupee</option>
                    <option value="USD">USD — US Dollar</option>
                    <option value="EUR">EUR — Euro</option>
                    <option value="GBP">GBP — British Pound</option>
                    <option value="INR">INR — Indian Rupee</option>
                    <option value="AUD">AUD — Australian Dollar</option>
                    <option value="CAD">CAD — Canadian Dollar</option>
                  </select>
                </label>

              </div>

              <label className="application-field">
                How Will the Funds Be Used? *

                <textarea
                  name="fundUsage"
                  value={form.fundUsage}
                  onChange={handleChange}
                  placeholder="Break down the expected expenses and explain how the requested amount will be used..."
                  rows={6}
                  required
                  aria-invalid={Boolean(errors.fundUsage)}
                />

                {errors.fundUsage && (
                  <small className="application-validation-error">
                    {errors.fundUsage}
                  </small>
                )}
              </label>

              <div className="application-info-note">
                The requested amount and currency will need to be reviewed
                before a campaign can be approved. Currency and payout
                availability will depend on supported payment services.
              </div>

            </section>
          )}

          {/* STEP 5: SUPPORTING EVIDENCE */}

         

          {step === 4 && (
            <section className="application-section">

              <div className="application-section-heading">
                <ShieldCheck size={25} />

                <div>
                  <h2>Supporting Evidence</h2>

                  <p>
                    Supporting documents help reviewers assess your request.
                  </p>
                </div>
              </div>

              <div className="application-info-note">
                In this frontend demonstration, files are not uploaded to a
                server. Only their filenames are saved in your draft. If you
                refresh the page, you must select the actual files again.
                Please do not select real sensitive medical or identity documents.
              </div>

              <label className="application-upload">
                <ShieldCheck size={30} />

                <strong>Select Supporting Documents</strong>
                <span>PDF, JPG or PNG files</span>

                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  multiple
                  onChange={handleFileChange}
                />
              </label>

              {errors.files && (
                <small className="application-validation-error">
                  {errors.files}
                </small>
              )}

              {fileNames.length > 0 && (
                <div className="application-selected-files">
                  <strong>Selected file names</strong>

                  {fileNames.map((fileName, index) => (
                    <p key={`${fileName}-${index}`}>
                       <CheckCircle2 size={15} />
                      {fileName}
                    </p>
                  ))}
                </div>
              )}

              <p className="application-small-note">
                Examples include relevant medical estimates, educational
                expense documents, or other evidence supporting your request.
                The actual requirements depend on the selected cause.
              </p>


            </section>
          )}

          {/* STEP 6: REVIEW */}

          {step === 5 && (
            <section className="application-section">

              <div className="application-section-heading">
                <CheckCircle2 size={25} />

                <div>
                  <h2>Review Your Application</h2>
                  <p>
                    Check your information before submitting.
                  </p>
                </div>
              </div>

              <div className="application-review-group">
                <h3>Applicant</h3>

                <p>
                  <strong>Name:</strong> {form.fullName}
                </p>

                <p>
                  <strong>Email:</strong> {form.email}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {formatPhoneNumber(form.phone, form.country)}
                </p>

                <p>
                  <strong>Country:</strong> {getCountryName(form.country)}
                </p>
              </div>

              <div className="application-review-group">
                <h3>Beneficiary</h3>

                {form.applyingFor === "myself" ? (
                  <p>
                    {form.fullName} (Applicant and beneficiary)
                  </p>
                ) : (
                  <>
                    <p>
                      <strong>Name:</strong> {form.beneficiaryName}
                    </p>

                    <p>
                      <strong>Relationship:</strong>{" "}
                      {form.beneficiaryRelationship}
                    </p>

                    <p>
                      <strong>Contact:</strong>{" "}
                      {form.beneficiaryContact
                        ? formatPhoneNumber(
                            form.beneficiaryContact,
                            form.country
                          )
                        : "Not provided"}
                    </p>
                  </>
                )}
              </div>

              <div className="application-review-group">
                <h3>Fundraising Cause</h3>

                <p>
                  <strong>Category:</strong> {form.category}
                </p>

                <p>
                  <strong>Title:</strong> {form.causeTitle}
                </p>

                <p>
                  <strong>Story:</strong> {form.story}
                </p>
              </div>

              <div className="application-review-group">
                <h3>Financial Requirements</h3>

                <p>
                  <strong>Requested:</strong>{" "}
                  {Number(form.requestedAmount).toLocaleString()}{" "}
                  {form.currency}
                </p>

                <p>
                  <strong>Fund usage:</strong> {form.fundUsage}
                </p>
              </div>

              <div className="application-review-group">
                <h3>Supporting Documents</h3>

                <p>
                  {fileNames.length > 0
                    ? fileNames.join(", ")
                    : "No files selected"}
                </p>
              </div>

              <label className="application-declaration">
                <input
                  type="checkbox"
                  checked={form.declaration}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      declaration: event.target.checked,
                    }))
                  }
                />

                <span>
                  I confirm that the information provided is accurate to
                  the best of my knowledge and understand that this
                  demonstration submission does not mean my campaign
                  has been approved.
                </span>
              </label>

            </section>
          )}

          {/* NAVIGATION BUTTONS */}
          
          <div className="application-navigation">

            <button
              type="button"
              className="application-secondary-button"
              onClick={previousStep}
              disabled={step === 0}
            >
              <ArrowLeft size={17} />
              Previous
            </button>

            {step < steps.length - 1 ? (
              <button
                type="button"
                className="application-primary-button"
                onClick={nextStep}
              >
                Continue
                <ArrowRight size={17} />
              </button>
            ) : (
              <button
                type="submit"
                className="application-primary-button"
                disabled={!form.declaration || isSubmitting }
              >
                {isSubmitting ? "Submitting..." : "Submit Application"}
                <CheckCircle2 size={17} />
              </button>
            )}

          </div>

        </form>
      </div>
    </main>
  );
}

export default IndividualApplication;

            