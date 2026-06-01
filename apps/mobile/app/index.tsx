import { Redirect } from "expo-router";

export default function Index() {
  // Langsung lempar user ke halaman tabs
  return <Redirect href="/(tabs)" />;
}