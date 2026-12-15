import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import AppLayout from '@/components/AppLayout';
import SignIn from '@/pages/SignIn';
import Home from '@/pages/Home';
import Chat from '@/pages/Chat';
import Voice from '@/pages/Voice';
import Characters from '@/pages/Characters';
import History from '@/pages/History';
import Memory from '@/pages/Memory';
import Diary from '@/pages/Diary';
import TraceP from '@/pages/TraceP';
import Phl from '@/pages/Phl';
import Sree from '@/pages/Sree';
import Mse from '@/pages/Mse';
import Biopsychosocial from '@/pages/Biopsychosocial';
import Learning from '@/pages/Learning';
import SocialPractice from '@/pages/SocialPractice';
import Reminders from '@/pages/Reminders';
import Help from '@/pages/Help';
import Devices from '@/pages/Devices';
import Emergency from '@/pages/Emergency';
import Privacy from '@/pages/Privacy';
import Settings from '@/pages/Settings';
import Language from '@/pages/Language';
import Reports from '@/pages/Reports';
import ProblemExplorer from '@/pages/ProblemExplorer';
import Knowledge from '@/pages/Knowledge';
import Maker from '@/pages/Maker';
import StyleStudio from '@/pages/StyleStudio';
import { Spinner } from '@/components/ui';

function Protected({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <Spinner label="Loading CulturaMind" />;
  if (!session) return <Navigate to="/signin" replace />;
  return <>{children}</>;
}



export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/signin" element={<SignIn />} />
          <Route path="/help" element={<Help />} />
          <Route
            element={
              <Protected>
                <AppLayout />
              </Protected>
            }
          >
            <Route index element={<Home />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/voice" element={<Voice />} />
            <Route path="/characters" element={<Characters />} />
            <Route path="/history" element={<History />} />
            <Route path="/memory" element={<Memory />} />
            <Route path="/diary" element={<Diary />} />
            <Route path="/style-studio" element={<StyleStudio />} />
            <Route path="/problem-explorer" element={<ProblemExplorer />} />
            <Route path="/trace-p" element={<TraceP />} />
            <Route path="/phl" element={<Phl />} />
            <Route path="/sree" element={<Sree />} />
            <Route path="/social-practice" element={<SocialPractice />} />
            <Route path="/learning" element={<Learning />} />
            <Route path="/knowledge" element={<Knowledge />} />
            <Route path="/mse" element={<Mse />} />
            <Route path="/biopsychosocial" element={<Biopsychosocial />} />
            <Route path="/reminders" element={<Reminders />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/devices" element={<Devices />} />
            <Route path="/emergency" element={<Emergency />} />
            <Route path="/language" element={<Language />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/maker" element={<Maker />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
