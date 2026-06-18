import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import authClient from "../api/authClient";

type Project = {
  id: number;
  name: string;
};

function projectToCardIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("vault")) return "Image Vault";
  if (n.includes("health")) return "Health Tracker";
  if (n.includes("observe") || n.includes("api")) return "API Observe";
  return "API Observe";
}

export default function ProjectsPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);

  const activeApiKey = useMemo(() => localStorage.getItem("api_key"), []);

  const lastProjectId = localStorage.getItem("project_id");
  const lastProjectName = localStorage.getItem("project_name");


  const loadProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authClient.get("/projects/");
      const list = Array.isArray(res.data) ? (res.data as Project[]) : [];
      setProjects(list);

      if (list.length === 0) {
        navigate("/create-project");
      }
    } catch (e) {
      console.log(e);
      setError("Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openProject = (project: Project) => {
    localStorage.setItem("project_id", project.id.toString());
    localStorage.setItem("project_name", project.name);
    navigate("/dashboard");
  };

  const deleteProject = async (projectId: number) => {
    const ok = window.confirm(
      "Delete Image Vault?\n\nThis action cannot be undone."
    );
    if (!ok) return;

    try {
      await authClient.delete(`/projects/project/${projectId}`);
      await loadProjects();
    } catch (e) {
      console.log(e);
      alert("Failed to delete project.");
    }
  };

  return (
    <div className="container" style={{ paddingTop: 18, paddingBottom: 28 }}>
      <div className="stickyHeader">
        <div className="headerBar">
          <div className="brand">
            <div className="logo" />
            <div>
              <div style={{ fontWeight: 850, letterSpacing: "-0.02em" }}>API Observe</div>
              <div className="subtle" style={{ fontFamily: "var(--mono)", fontSize: 12, marginTop: 3 }}>
                Projects
              </div>
            </div>
          </div>

          <div className="apiKeyPill" aria-label="API key status">
            <span className="subtle" style={{ fontFamily: "var(--mono)", fontSize: 12 }}>Key</span>
            <span className="keyMask">{activeApiKey ? "Available" : "Missing"}</span>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <div
          className="card"
          style={{
            borderRadius: 16,
            padding: 16,
            background: "rgba(18, 28, 48, 0.62)",
            border: "1px solid rgba(148, 163, 184, 0.18)",
            marginBottom: 18,
            display: lastProjectId && lastProjectName ? "block" : "none",
          }}
        >
          <div className="kicker">Last Active Project</div>
          <div style={{ marginTop: 8, fontFamily: "var(--sans)", fontWeight: 850, fontSize: 18 }}>
            🟢 {lastProjectName ?? ""}
          </div>
          <div style={{ marginTop: 12 }}>
            <button
              className="btn"
              onClick={() => {
                if (lastProjectId) {
                  localStorage.setItem("project_id", lastProjectId);
                  if (lastProjectName) localStorage.setItem("project_name", lastProjectName);
                }
                navigate("/dashboard");
              }}
            >
              Resume Dashboard
            </button>
          </div>
        </div>
        {error && (

          <div
            style={{
              border: "1px solid rgba(239, 68, 68, 0.35)",
              background: "rgba(239, 68, 68, 0.08)",
              padding: 12,
              borderRadius: 14,
              fontFamily: "var(--mono)",
              fontSize: 12,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="skeletonGrid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            <div className="skel" />
            <div className="skel" />
            <div className="skel" />
          </div>
        ) : projects.length === 0 ? (
          <div className="empty">
            <div style={{ fontSize: 16, marginBottom: 6, color: "rgba(226,232,240,0.95)", fontWeight: 800 }}>
              No projects yet.
            </div>
            <div className="subtle">Create your first project.</div>
          </div>
        ) : (
          <div
            className="chartGrid"
            style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", marginTop: 6 }}
          >
            {projects.map((project) => {
              const label = projectToCardIcon(project.name);
              const isActive = localStorage.getItem("project_id") === project.id.toString();
              const hasApiKey = isActive && !!localStorage.getItem("api_key");

              return (
                <div
                  key={project.id}
                  className="card"
                  style={{
                    borderRadius: 16,
                    padding: 16,
                    background: "rgba(18, 28, 48, 0.62)",
                    border: "1px solid rgba(148, 163, 184, 0.18)",
                    boxShadow: isActive ? "0 14px 40px rgba(0, 0, 0, 0.35), var(--glow)" : undefined,
                    position: "relative",
                    overflow: "hidden",
                    transition: "box-shadow 180ms ease, transform 160ms ease, border-color 160ms ease",
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget;
                    el.style.borderColor = "rgba(34, 197, 94, 0.55)";
                    el.style.boxShadow = "0 14px 40px rgba(0, 0, 0, 0.35), var(--glow)";
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget;
                    el.style.borderColor = "rgba(148, 163, 184, 0.18)";
                    el.style.boxShadow = isActive ? "0 14px 40px rgba(0, 0, 0, 0.35), var(--glow)" : "0 14px 40px rgba(0, 0, 0, 0.35)";
                  }}
                >
                  <div className="kicker">{isActive ? "🟢 Active Project" : "Project"}</div>
                  <h3 style={{ marginTop: 10, fontFamily: "var(--sans)", fontSize: 18 }}>
                    {label}
                  </h3>

                  <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                    {hasApiKey ? (
                      <div className="statTop" style={{ justifyContent: "flex-start" }}>
                        <div style={{ fontFamily: "var(--mono)", fontSize: 12, color: "rgba(226,232,240,0.92)" }}>
                          API Key Available ✓
                        </div>
                        <div className="badgeDot" aria-label="success" />
                      </div>
                    ) : (
                      <div style={{ fontFamily: "var(--mono)", fontSize: 12, color: "rgba(226,232,240,0.92)" }}>
                        No API Key
                        <div style={{ marginTop: 8 }}>
                          <button
                            className="btn smallBtn"
                            onClick={() => {
                              localStorage.setItem("project_id", project.id.toString());
                              localStorage.setItem("project_name", project.name);
                              navigate("/generate-key");
                            }}
                            style={{
                              borderColor: "rgba(148, 163, 184, 0.18)",
                              background: "rgba(8, 14, 27, 0.45)",
                            }}
                          >
                            Generate Key
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="subtle" style={{ marginTop: 8, fontFamily: "var(--mono)", fontSize: 12 }}>
                    {project.name}
                  </div>

                  <div style={{ height: 14 }} />

                  <div style={{ display: "flex", gap: 10 }}>
                    <button className="btn" onClick={() => openProject(project)} style={{ flex: 1 }}>
                      Open Dashboard
                    </button>
                    <button
                      className="btn"
                      onClick={() => deleteProject(project.id)}
                      style={{
                        borderColor: "rgba(239, 68, 68, 0.55)",
                        background: "rgba(239, 68, 68, 0.10)",
                      }}
                      title="Delete Project"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ marginTop: 18, display: "flex", justifyContent: "center" }}>
          <button
            className="btn"
            onClick={() => navigate("/create-project")}
            style={{
              borderColor: "rgba(34, 197, 94, 0.55)",
              background: "rgba(34, 197, 94, 0.10)",
            }}
          >
            + Create New Project
          </button>
        </div>
      </div>
    </div>
  );
}

