import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../api/authApi";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await registerUser(email, password);

      alert("Registered successfully");
      navigate("/login");
    } catch (err) {
      console.log(err);
      setError("Registration failed. Please try again.");
      alert("Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="authWrap">
      <div className="authCard card">
        <div className="cardInner">
          <div className="kicker">API OBSERVE</div>
          <h1 style={{ marginTop: 10 }}>Create your account</h1>
          <p className="subtle" style={{ marginTop: 8, lineHeight: 1.4 }}>
            Simple observability for developers.
          </p>

          <div className="hr" />

          <form onSubmit={handleRegister}>
            <div className="grid" style={{ gap: 12 }}>
              <input
                className="input"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                className="input"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && (
                <div
                  style={{
                    border: "1px solid rgba(239, 68, 68, 0.35)",
                    background: "rgba(239, 68, 68, 0.08)",
                    padding: 12,
                    borderRadius: 12,
                    color: "rgba(255, 255, 255, 0.92)",
                    fontFamily: "var(--mono)",
                    fontSize: 12,
                  }}
                >
                  {error}
                </div>
              )}

              <button className="btn" type="submit" disabled={loading}>
                {loading ? "Registering..." : "Register"}
              </button>

              <p className="subtle" style={{ marginTop: 6, fontFamily: "var(--sans)" }}>
                Already have an account?{" "}
                <Link to="/login" style={{ fontWeight: 700 }}>
                  Login
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

