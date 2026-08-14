import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CreateEstimate from './pages/CreateEstimate';
import EstimatesPage from './pages/EstimatesPage';
import AdminPanel from './pages/AdminPanel';
import MainLayout from './layouts/MainLayout';
import PipePaintingCalculator from './components/PipePaintingCalculator';
import FormulaSidebar from './components/FormulaSidebar';
import FormulaCalculatorPage from './pages/FormulaCalculatorPage';

const isAuthenticated = () => !!localStorage.getItem('token');

const App = () => (
  <Router>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />


      <Route element={isAuthenticated() ? <MainLayout /> : <Navigate to="/login" />}>
        <Route path="/create-estimate" element={<CreateEstimate />} />
        <Route path="/estimates" element={<EstimatesPage />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/calculator" element={<PipePaintingCalculator />} />
        <Route path="/formulas" element={<FormulaSidebar />} />
        <Route path="/formula/:id" element={<FormulaCalculatorPage />} />
      </Route>

      <Route path="*" element={<Navigate to={isAuthenticated() ? '/estimates' : '/login'} />} />
    </Routes>
  </Router>
);

export default App;
