
import React, { useContext } from 'react';
import BrowserFrame from './components/BrowserFrame';
import { ApiKeyProvider } from './contexts/ApiKeyContext';
import { HistoryProvider } from './contexts/HistoryContext';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import { LoginView } from './components/LoginView';
import { CustomizationProvider, CustomizationContext } from './contexts/CustomizationContext';
import { BookmarkProvider } from './contexts/BookmarkContext';

const AppThemed: React.FC = () => {
  const { settings } = useContext(CustomizationContext);

  return (
     <div className={`h-screen w-screen bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white flex items-center justify-center p-0 sm:p-4 ${settings.theme}`}>
      <BrowserFrame />
    </div>
  )
}

const AppContent: React.FC = () => {
  const { currentUser } = useContext(AuthContext);

  if (!currentUser) {
    return <LoginView />;
  }

  return (
    <ApiKeyProvider>
      <HistoryProvider>
        <BookmarkProvider>
          <CustomizationProvider>
            <AppThemed />
          </CustomizationProvider>
        </BookmarkProvider>
      </HistoryProvider>
    </ApiKeyProvider>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;