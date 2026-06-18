import { useNavigate } from "react-router-dom";
import { useState } from "react";
import client from "../api/client";

function maskKey(key: string) {
  if (!key) return "";
  const parts = key.split("_");
  const prefix = parts[0] || "key";
  return `${prefix}_xxxxxxxx`;
}

function GenerateKeyPage() {
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const navigate = useNavigate();

  const generateKey = async () => {
    if (loading || apiKey) return;

    setLoading(true);
    setCopied(false);

    try {
      const token = localStorage.getItem("token");
      const projectId = localStorage.getItem("project_id");

      const response = await client.post(
        `/project/${projectId}/keys`,
        { name: "Default Key" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApiKey(response.data.api_key);
      localStorage.setItem("api_key", response.data.api_key);
    } catch (error) {
      console.log(error);
      alert("Failed to generate API key");
    } finally {
      setLoading(false);
    }
  };

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="authWrap">
      <div className="authCard card">
        <div className="cardInner">
          <div className="kicker">API KEY</div>

          <h1 style={{ marginTop: 10 }}>Generate API Key</h1>

          <p className="subtle" style={{ marginTop: 8, lineHeight: 1.4 }}>
            Use this key to ingest events.
          </p>

          <div className="hr" />

          <div className="grid" style={{ gap: 12 }}>
            <button
              className="btn"
              onClick={generateKey}
              disabled={loading || !!apiKey}
            >
              {loading
                ? "Generating..."
                : apiKey
                ? "Key generated"
                : "Generate Key"}
            </button>

            {apiKey ? (
              <>
                <div className="statTop">
                  <div
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: 12,
                      color: "var(--muted)",
                    }}
                  >
                    Generated key
                  </div>

                  <div className="badgeDot" aria-label="success" />
                </div>

                <div className="apiKeyPill">
                  <span
                    className="subtle"
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: 12,
                    }}
                  >
                    Preview
                  </span>

                  <span className="keyMask">{maskKey(apiKey)}</span>
                </div>

                <div
                  style={{
                    border: "1px solid rgba(148, 163, 184, 0.18)",
                    background: "rgba(8, 14, 27, 0.45)",
                    borderRadius: 14,
                    padding: 12,
                    fontFamily: "var(--mono)",
                    fontSize: 12,
                    lineHeight: 1.4,
                    wordBreak: "break-all",
                    color: "rgba(226, 232, 240, 0.95)",
                  }}
                >
                  {apiKey}
                </div>

                <div className="statTop">
                  <button className="btn smallBtn" onClick={copyKey}>
                    {copied ? "Copied" : "Copy"}
                  </button>

                  <button
                    className="btn smallBtn"
                    onClick={() => navigate("/dashboard")}
                    style={{
                      borderColor: "rgba(34, 197, 94, 0.55)",
                      background: "rgba(34, 197, 94, 0.12)",
                    }}
                  >
                    Go To Dashboard
                  </button>
                </div>
              </>
            ) : (
              <div
                className="subtle"
                style={{
                  fontFamily: "var(--mono)",
                  fontSize: 12,
                }}
              >
                Click “Generate Key” to create one. (Not regenerated automatically.)
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GenerateKeyPage;