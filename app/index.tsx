
import { Redirect } from 'expo-router';
import { useAppContext } from '../context/AppContext';

export default function Index() {
  const { isOnboarded, loading } = useAppContext();

  if (loading) return null;

  if (!isOnboarded) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}

