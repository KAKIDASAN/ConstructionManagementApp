import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Home from "./pages/Home";
import RoleSelect from "./pages/RoleSelect";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import FindWorkers from "./pages/FindWorkers";
import FindSuppliers from "./pages/FindSuppliers";
import Jobs from "./pages/Jobs";
import AvailableJobs from "./pages/AvailableJobs";
import MyJobs from "./pages/MyJobs";
import Orders from "./pages/Orders";
import IncomingOrders from "./pages/IncomingOrders";
import CostEstimation from "./pages/CostEstimation";
import AIDesign from "./pages/AIDesign";
import HouseBuilder from "./pages/HouseBuilder";
import Visualize3D from "./pages/Visualize3D";
import Messages from "./pages/Messages";
import Files from "./pages/Files";
import WorkerProfile from "./pages/WorkerProfile";
import SupplierProfile from "./pages/SupplierProfile";
import SettingsPage from "./pages/Settings";
import AdminUsers from "./pages/AdminUsers";
import Analytics from "./pages/Analytics";
import Drawing2D from "./pages/Drawing2D";
import ESign from "./pages/ESign";
import ESignAdminDashboard from "./pages/ESignAdminDashboard";
import ESignStaffDashboard from "./pages/ESignStaffDashboard";
import Contracts from "./pages/Contracts";
import Progress from "./pages/Progress";
import Reports from "./pages/Reports";
import Subcontractors from "./pages/Subcontractors";
import Assignments from "./pages/Assignments";
import Financials from "./pages/Financials";
import Documents from "./pages/Documents";
import Notifications from "./pages/Notifications";

function Router() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/role-select" component={RoleSelect} />
        <Route path="/projects" component={Projects} />
        <Route path="/projects/:id" component={ProjectDetail} />
        <Route path="/find-workers" component={FindWorkers} />
        <Route path="/find-suppliers" component={FindSuppliers} />
        <Route path="/jobs" component={Jobs} />
        <Route path="/available-jobs" component={AvailableJobs} />
        <Route path="/my-jobs" component={MyJobs} />
        <Route path="/orders" component={Orders} />
        <Route path="/incoming-orders" component={IncomingOrders} />
        <Route path="/cost-estimation" component={CostEstimation} />
        <Route path="/ai-design" component={AIDesign} />
        <Route path="/house-builder" component={HouseBuilder} />
        <Route path="/3d-view" component={Visualize3D} />
        <Route path="/messages" component={Messages} />
        <Route path="/files" component={Files} />
        <Route path="/worker-profile" component={WorkerProfile} />
        <Route path="/supplier-profile" component={SupplierProfile} />
        <Route path="/settings" component={SettingsPage} />
        <Route path="/admin/users" component={AdminUsers} />
        <Route path="/admin/projects" component={Projects} />
        <Route path="/admin/analytics" component={Analytics} />
        <Route path="/drawing" component={Drawing2D} />
        <Route path="/esign" component={ESign} />
        <Route path="/esign/admin-dashboard" component={ESignAdminDashboard} />
        <Route path="/esign/staff-dashboard" component={ESignStaffDashboard} />
        {/* Contract Management */}
        <Route path="/contracts" component={Contracts} />
        <Route path="/progress" component={Progress} />
        <Route path="/reports" component={Reports} />
        {/* People */}
        <Route path="/subcontractors" component={Subcontractors} />
        <Route path="/assignments" component={Assignments} />
        {/* Finance */}
        <Route path="/financials" component={Financials} />
        {/* System */}
        <Route path="/documents" component={Documents} />
        <Route path="/notifications" component={Notifications} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
