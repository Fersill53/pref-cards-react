import CardsApp from './CardsApp.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import AccessScreen from './components/AccessScreen.jsx';
import { useAuth } from './data/useAuth.js';

// Only approved people get past this: everyone else sees the sign-in screen or a
// waiting / removed message.
export default function App() {
  const auth = useAuth();

  switch (auth.status) {
    case 'loading':
      return <div className="app-status">Loading…</div>;
    case 'signedOut':
      return <AuthScreen auth={auth} />;
    case 'approved':
      return <CardsApp account={auth.account} signOut={auth.signOut} />;
    default:
      return <AccessScreen status={auth.status} account={auth.account} signOut={auth.signOut} />;
  }
}
