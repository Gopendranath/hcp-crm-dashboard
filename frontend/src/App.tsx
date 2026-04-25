import { Provider } from "react-redux";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { store } from "@/store";
import { MainLayout } from "@/components/layout/MainLayout";
import { publicRoutes } from "@/config";
import { ErrorBoundary } from "@/components";

function AppContent() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          {publicRoutes.map((route) => (
            <Route
              key={route.path || "index"}
              path={route.path}
              index={route.index}
              element={route.element}
            />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export function App() {
  return (
    <Provider store={store}>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </Provider>
  );
}

export default App;
