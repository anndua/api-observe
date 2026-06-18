# TODO

## Step 1 — Frontend auth refresh (axios interceptors)
- Implement automatic refresh token handling using axios interceptors.
- On 401/expired access token: POST /auth/refresh, store new access token, retry original request.
- If refresh fails: clear localStorage keys: token, refresh_token, project_id, project_name, api_key. Redirect to /login.
- Ensure existing localStorage keys are preserved.

## Step 2 — Routing flow changes
- After successful login: always navigate to /projects (never auto-open /dashboard).
- Ensure /projects route exists and is used.

## Step 3 — Projects page UI/behavior
- Update ProjectsPage to match required UI.
- Fetch GET /projects/ with bearer token and show all projects.
- Add + Create New Project button (keep CreateProject/GenerateKey/Dashboard flow intact).
- Add per-project Open Dashboard (stores project_id/project_name/api_key then navigate("/dashboard")).
- Add per-project Delete Project with confirmation; refresh project list.
- Show Last Active Project section from localStorage project_id/project_name.
- If API key exists for the active project: show API Key Available ✓; else show No API Key + Generate Key.

## Step 4 — Project deletion backend
- Add backend delete endpoint in /routers/projects.py (option a chosen).
- Ensure deletion removes:
  - the Project
  - API keys belonging to that project
  - RequestLogs belonging to that project
- Only delete data for the selected project (current_user owner enforcement).

## Step 5 — Navbar and logout
- Ensure Navbar shows:
  - 🟢 Active Project + project name
  - Logged in as user@email.com
  - Switch Project, Logout
- Logout clears required localStorage keys and redirects to /login.
- Do not break dashboard internals.

## Step 6 — Validate requirements
- Confirm dashboard charts/packet animations/polling/live request visualization stay unchanged.
- Confirm dashboard history does NOT reset when switching to old projects (no chart/status-code/latency/request-history localStorage caching).

