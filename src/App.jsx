import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./Pages/Home";
import AddTrain from "./Pages/AddTrain";
import ScheduleTrain from "./Pages/ScheduleTrain";

// 🔹 Import the sidebar
import TrainWhatIfSidebar from "./components/TrainWhatIfSidebar";

function App() {
  return (
    <Router>
      <Header />

      {/* 🔹 Sidebar always visible on all pages */}
      <TrainWhatIfSidebar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/add-train" element={<AddTrain />} />
        <Route path="/sc" element={<ScheduleTrain />} />
      </Routes>
    </Router>
  );
}

export default App;
