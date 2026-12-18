import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import { AppProvider } from './context/AppContext';
import {
  Home,
  FindDonors,
  RequestBlood,
  Dashboard,
  Hospitals,
  RegisterPage,
  LoginPage,
  RequestStatusPage,
  AdminDashboard,
  AboutPage,
  HelpCenterPage,
  SafetyGuidelinesPage,
  EligibilityCriteriaPage,
  FAQPage,
  ContactPage,
  NotFound,
} from './pages';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/find-donors" element={<FindDonors />} />
      <Route path="/request-blood" element={<RequestBlood />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/hospitals" element={<Hospitals />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/help" element={<HelpCenterPage />} />
      <Route path="/safety" element={<SafetyGuidelinesPage />} />
      <Route path="/eligibility" element={<EligibilityCriteriaPage />} />
      <Route path="/faq" element={<FAQPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/request-status/:id" element={<RequestStatusPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppProvider>
          <AppRoutes />
        </AppProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
