import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";

function CreateProjectPage() {
  const [name, setName] = useState("");
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const createProject = async () => {
    setLoading(true);
    setSuccess(false);

    try {
      const token = localStorage.getItem("token");

      const response = await client.post(
        "/projects/",
        { name },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      localStorage.setItem("project_id", response.data.id.toString());
      localStorage.setItem("project_name", name);

      setSuccess(true);
      alert("Project created successfully");
      navigate("/generate-key");
    } catch (error) {
      console.log(error);
      alert("Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authWrap">
      <div className="authCard card">
        <div className="cardInner">
          <div className="kicker">PROJECT</div>

          <h1 style={{ marginTop: 10 }}>Create Project</h1>

          <p
            className="subtle"
            style={{ marginTop: 8, lineHeight: 1.4 }}
          >
            Start collecting request stats.
          </p>

          <div className="hr" />

          <div className="grid" style={{ gap: 12 }}>
            <input
              className="input"
              type="text"
              placeholder="Project Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <button
              className="btn"
              onClick={createProject}
              disabled={loading || !name.trim()}
            >
              {loading ? "Creating..." : "Create Project"}
            </button>

            {success && (
              <div
                style={{
                  border: "1px solid rgba(34, 197, 94, 0.35)",
                  background: "rgba(34, 197, 94, 0.08)",
                  padding: 12,
                  borderRadius: 12,
                  color: "rgba(255, 255, 255, 0.92)",
                  fontFamily: "var(--mono)",
                  fontSize: 12,
                }}
              >
                Project created successfully.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateProjectPage;