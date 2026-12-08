
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";

import { AuthProvider } from "./context/AuthContext";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

// Lazy-loaded Agent Panel
const AgentPanel = lazy(() => import("./panels/AgentPanel"));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />

        <Suspense fallback={<h2>Loading Agent Panel...</h2>}>
          <Routes>
            <Route path="/" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/book" element={<BookParcelPage />} />
              <Route path="/my-parcels" element={<MyParcelsPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredRole="agent" />}>
              <Route path="/agent" element={<AgentPanel />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
