import { createBrowserRouter, RouterProvider } from "react-router";
import { App as AntApp } from "antd";
import CompetenceMatrixPage from "./pages/CompetenceMatrixPage";
import ModelSettingsPage from "./pages/ModelSettingsPage";
import OntologyCompetenceLinksPage from "./pages/OntologyCompetenceLinksPage";
import OntologyListPage from "./pages/OntologyListPage";
import TokenPage from "./pages/TokenPage";

const router = createBrowserRouter([
  { path: "/", element: <OntologyListPage /> },
  { path: "/ontologies/:id", element: <OntologyCompetenceLinksPage /> },
  { path: "/ontologies/:id/elements/:elementId", element: <OntologyCompetenceLinksPage /> },
  { path: "/ontologies/:id/matrix", element: <CompetenceMatrixPage /> },
  { path: "/settings", element: <ModelSettingsPage /> },
  { path: "/token", element: <TokenPage /> },
]);

export default function App() {
  return (
    <AntApp>
      <RouterProvider router={router} />
    </AntApp>
  );
}
