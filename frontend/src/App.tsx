import { BrowserRouter, Route, Routes } from "react-router";
import { JobsPage } from "@/features/jobs/jobs-page";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<JobsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
