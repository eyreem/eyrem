import { Redirect } from 'expo-router';

/** A link the app does not know, for example an old or a forged one, opens the home screen. */
export default function NotFound() {
  return <Redirect href="/" />;
}
