import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import Landing from "./pages/Landing";
import Privacy from "./pages/Privacy";

export default function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/about" element={<About />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/feedback" element={<Navigate to="/#feedback" replace />} />
      <Route path="/Services" element={<Navigate to="/#how" replace />} />
      <Route path="/Contact" element={<Navigate to="/#feedback" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
