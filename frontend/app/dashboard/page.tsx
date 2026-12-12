import Dashboard from "../components/Dashboard";
import MonitoringDashboard from "../components/MonitoringDashboard";

export default function DashboardPage() {
  return (
    <div className="container" style={{ marginTop: "5rem" }}>
      <Dashboard />
      <hr className="my-5" />
      <MonitoringDashboard />
    </div>
  );
}
