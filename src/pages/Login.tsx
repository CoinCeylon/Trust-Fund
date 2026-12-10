
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Heart, ArrowRight } from "lucide-react";

type AccountType = "donor" | "fundraiser" | "both";

type StoredAccount = {
  name: string;
  email: string;
  phone: string;
  accountType: AccountType;
};

function Login() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("donor");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    const accounts: StoredAccount[] = JSON.parse(
      localStorage.getItem("trustfund_accounts") || "[]"
    );

    let account: StoredAccount;

    if (mode === "register") {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Your passwords do not match.");
        return;
      }

      if (accounts.some((item) => item.email.toLowerCase() === email.toLowerCase())) {
        setError("An account with this email already exists.");
        return;
      }

      account = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        accountType,
      };

      // Demo only: stores profile details, not passwords.
      localStorage.setItem(
        "trustfund_accounts",
        JSON.stringify([...accounts, account])
      );
    } else {
      const existingAccount = accounts.find(
        (item) => item.email.toLowerCase() === email.trim().toLowerCase()
      );

      if (!existingAccount) {
        setError("No demo account was found with this email. Please create an account first.");
        return;
      }

      account = existingAccount;
    }

    // Demo session only. This does not verify credentials securely.
    sessionStorage.setItem("trustfund_current_user", JSON.stringify(account));
    window.dispatchEvent(new Event("trustfund-auth-change"));

    navigate("/dashboard");
  };

  return (
    <main className="auth-page">
      <div className="auth-background-glow auth-glow-one" />
      <div className="auth-background-glow auth-glow-two" />

      <section className="auth-container">
        <div className="auth-brand">
          <div className="auth-logo">
            <Heart size={27} />
          </div>
          <span>TrustFund</span>
        </div>

        <div className="auth-card">
          <div className="auth-heading">
            <span className="auth-eyebrow">YOUR TRUSTED GIVING PLATFORM</span>
            <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
            <p>
              {mode === "login"
                ? "Sign in to continue your journey with TrustFund."
                : "Join TrustFund and make a meaningful difference."}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === "login" ? "auth-tab active" : "auth-tab"}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Sign In
            </button>

            <button
              type="button"
              className={mode === "register" ? "auth-tab active" : "auth-tab"}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Create Account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <div className="auth-field">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="accountType">Account Purpose</label>
                  <select
                    id="accountType"
                    value={accountType}
                    onChange={(event) =>
                      setAccountType(event.target.value as AccountType)
                    }
                  >
                    <option value="donor">Donor</option>
                    <option value="fundraiser">Fundraiser</option>
                    <option value="both">Donor + Fundraiser</option>
                  </select>
                  <small>You can donate and fundraise using the same account.</small>
                </div>
              </>
            )}

            <div className="auth-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <div className="auth-password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="auth-eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div className="auth-field">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="auth-password-wrapper">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="auth-eye-button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>
            )}

            {mode === "login" && (
              <div className="auth-forgot">
                <button
                  type="button"
                  onClick={() =>
                    setError("Password recovery will be available when backend authentication is connected.")
                  }
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && <div className="auth-error">{error}</div>}

            <button type="submit" className="auth-submit">
              {mode === "login" ? "Sign In" : "Create Account"}
              <ArrowRight size={19} />
            </button>
          </form>

          <div className="auth-switch">
            {mode === "login" ? (
              <>
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                >
                  Create one
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                >
                  Sign in
                </button>
              </>
            )}
          </div>

          <div className="auth-admin-note">
            Administrator accounts are created through authorized appointment,
            not public registration.
          </div>
        </div>

        <Link to="/" className="auth-back-home">
          <Heart size={15} />
          Back to TrustFund
        </Link>
      </section>
    </main>
  );
}

export default Login;
