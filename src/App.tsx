import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { Dashboard } from './pages/Dashboard';
import { CreateViva } from './pages/CreateViva';
import { VivaSessionView } from './pages/VivaSessionView';
import { Reports } from './pages/Reports';
import { CreateExam } from './pages/CreateExam';
import { WrittenExamView } from './pages/WrittenExamView';
import { StudentDashboard } from './pages/StudentDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/viva/new" element={<CreateViva />} />
        <Route path="/viva/:id" element={<VivaSessionView />} />
        <Route path="/exam/new" element={<CreateExam />} />
        <Route path="/exam/:id" element={<WrittenExamView />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </BrowserRouter>
  );
}
