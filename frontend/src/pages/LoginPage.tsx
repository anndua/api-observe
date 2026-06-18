import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../api/authApi";

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await loginUser(email, password);

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);

      // New flow: always go to projects page (never auto-open dashboard).
      navigate("/projects");
    } catch (err) {
      console.log(err);
      setError("Login failed. Please check your credentials.");
      alert("Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="authWrap">
      <div className="authCard card">
        <div className="cardInner">
          <div className="kicker">API OBSERVE</div>
          <h1 style={{ marginTop: 10 }}>Welcome back</h1>
          <p className="subtle" style={{ marginTop: 8, lineHeight: 1.4 }}>
            Monitor your APIs in real time.
          </p>

          <div className="hr" />

          <form onSubmit={handleLogin}>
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
                {loading ? "Logging in..." : "Login"}
              </button>

              <p className="subtle" style={{ marginTop: 6, fontFamily: "var(--sans)" }}>
                New user?{" "}
                <Link to="/" style={{ fontWeight: 700 }}>
                  Register
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

