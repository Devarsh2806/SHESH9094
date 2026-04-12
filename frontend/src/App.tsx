import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Workspace from './pages/Workspace';
import StudyGroup from './pages/StudyGroup';
import CareerCounselor from './pages/CareerCounselor';

function App() {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  return (
    <Router>
      <Routes>
        <Route path="/" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/" />} />
        <Route path="/workspace" element={isAuthenticated ? <Workspace /> : <Navigate to="/" />} />
        <Route path="/groups/:id" element={isAuthenticated ? <StudyGroup /> : <Navigate to="/" />} />
        <Route path="/counselor" element={isAuthenticated ? <CareerCounselor /> : <Navigate to="/" />} />
      </Routes>
    </Router>
  )
}

export default App;
