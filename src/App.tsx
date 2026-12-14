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
import Placeholder from '@/pages/Placeholder';
import TraceP from '@/pages/TraceP';
import Phl from '@/pages/Phl';
import Sree from '@/pages/Sree';
import Mse from '@/pages/Mse';
import Biopsychosocial from '@/pages/Biopsychosocial';
import Learning from '@/pages/Learning';
import SocialPractice from '@/pages/SocialPractice';
import Reminders from '@/pages/Reminders';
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
            <Route path="/style-studio" element={<Placeholder title="Style Studio" area="character customisation" />} />
            <Route path="/problem-explorer" element=<Placeholder title='Problem Explorer' area='problem exploration' /> />
            <Route path="/trace-p" element={<TraceP />} />
            <Route path="/phl" element={<Phl />} />
            <Route path="/sree" element={<Sree />} />
            <Route path="/social-practice" element={<SocialPractice />} />
            <Route path="/learning" element={<Learning />} />
            <Route path="/knowledge" element=<Placeholder title='Psychological Knowledge Library' area='knowledge library' /> />
            <Route path="/mse" element={<Mse />} />
            <Route path="/biopsychosocial" element={<Biopsychosocial />} />
            <Route path="/reminders" element={<Reminders />} />
            <Route path="/reports" element=<Placeholder title='Reports and Charts' area='reports and charts' /> />
            <Route path="/devices" element=<Placeholder title='Connected Services and Devices' area='CAMCA device connections' /> />
            <Route path="/emergency" element=<Placeholder title='MAER Emergency Centre' area='emergency workflows' /> />
            <Route path="/language" element=<Placeholder title='Language and Cultural Preferences' area='language and cultural preferences' /> />
            <Route path="/privacy" element=<Placeholder title='Privacy and Security' area='privacy and consent controls' /> />
            <Route path="/settings" element=<Placeholder title='Settings' area='settings' /> />
            <Route path="/help" element=<Placeholder title='Help and Support' area='help and support' /> />
            <Route path="/maker" element=<Placeholder title='Maker Console' area='protected maker analytics' /> />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
