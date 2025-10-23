import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import InstallStart from "./pages/InstallStart";
import InstallMonitor from "./pages/InstallMonitor";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<InstallStart />} />
        <Route path="/monitor/:jobId" element={<InstallMonitor />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
