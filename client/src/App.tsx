import { AppProvider } from './context/AppContext';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import AppRouter from './components/layout/AppRouter';

function App() {
  return (
    <AppProvider>
      <HelmetProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </HelmetProvider>
    </AppProvider>
  );
}

export default App;
