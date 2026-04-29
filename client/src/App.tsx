import { AppProvider } from './context/AppContext';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import AppRouter from './components/layout/AppRouter';
import ChatWidget from './components/chatbot/ChatWidget';

function App() {
  return (
    <AppProvider>
      <HelmetProvider>
        <AuthProvider>
          <AppRouter />
          <ChatWidget />
        </AuthProvider>
      </HelmetProvider>
    </AppProvider>
  );
}

export default App;
