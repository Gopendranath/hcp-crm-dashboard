import { DashboardPage } from "@/pages/DashboardPage";
import { LogInteractionPage } from "@/pages/LogInteractionPage";
import { HCPDirectoryPage } from "@/pages/HCPDirectoryPage";
import { InteractionsPage } from "@/pages/InteractionsPage";
import { MaterialsPage } from "@/pages/MaterialsPage";
import { Navigate } from "react-router-dom";

export interface RouteConfig {
  path?: string;
  element: React.ReactNode;
  index?: boolean;
}

export const publicRoutes: RouteConfig[] = [
  {
    index: true,
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: "dashboard",
    element: <DashboardPage />,
  },
  {
    path: "log-interaction",
    element: <LogInteractionPage />,
  },
  {
    path: "hcps",
    element: <HCPDirectoryPage />,
  },
  {
    path: "interactions",
    element: <InteractionsPage />,
  },
  {
    path: "materials",
    element: <MaterialsPage />,
  },
];
