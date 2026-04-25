import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useLocation } from "react-router-dom";

const routeTitles: Record<string, { title: string; breadcrumbs: string[] }> = {
  "/dashboard": { title: "Dashboard", breadcrumbs: ["Dashboard"] },
  "/log-interaction": { title: "Log Interaction", breadcrumbs: ["Log Interaction"] },
  "/hcps": { title: "HCP Directory", breadcrumbs: ["HCP Directory"] },
  "/interactions": { title: "Interactions", breadcrumbs: ["Interactions"] },
  "/materials": { title: "Materials", breadcrumbs: ["Materials"] },
};

export function MainLayout() {
  const location = useLocation();
  const routeInfo = routeTitles[location.pathname] || {
    title: "Dashboard",
    breadcrumbs: ["Dashboard"],
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col md:ml-60">
        <Header title={routeInfo.title} breadcrumbs={routeInfo.breadcrumbs} />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
