import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import AppShell from "@/components/AppShell";
import UploadPage from "@/pages/UploadPage";
import ProgressPage from "@/pages/ProgressPage";
import EditorPage from "@/pages/EditorPage";
import HistoryPage from "@/pages/HistoryPage";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<UploadPage />} />
            <Route path="/projects" element={<HistoryPage />} />
            <Route path="/projects/:projectId" element={<ProgressPage />} />
            <Route path="/projects/:projectId/editor" element={<EditorPage />} />
          </Routes>
        </AppShell>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#121212",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#FAFAFA",
            },
          }}
        />
      </BrowserRouter>
    </div>
  );
}

export default App;
