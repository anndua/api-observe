import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import CreateProjectPage from "./pages/CreateProjectPage";
import GenerateKeyPage from "./pages/GenerateKeyPage";
import DashboardPage from "./pages/DashboardPage";
import ProjectsPage from "./pages/ProjectsPage";

import { Routes, Route, Navigate } from "react-router-dom";

function App() {
  return (
    <div className="app-bg">
      <Routes>
        <Route path="/" element={<Navigate to="/register" />} />

        <Route path="/register" element={<RegisterPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/create-project"
          element={<CreateProjectPage />}
        />

        <Route
          path="/generate-key"
          element={<GenerateKeyPage />}
        />

        <Route
          path="/projects"
          element={<ProjectsPage />}
        />


        <Route
          path="/dashboard"
          element={<DashboardPage />}
        />
      </Routes>
    </div>
  );
}


export default App;