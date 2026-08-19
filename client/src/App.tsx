import { AppProvider } from './context/AppContext';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import AppRouter from './components/layout/AppRouter';
import CookieConsent from './components/ui/CookieConsent';

function App() {
  return (
    <AppProvider>
      <HelmetProvider>
        <AuthProvider>
          <AppRouter />
          <CookieConsent />
        </AuthProvider>
      </HelmetProvider>
    </AppProvider>
  );
}

export default App;
