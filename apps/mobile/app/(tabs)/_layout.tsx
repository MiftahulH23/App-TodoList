import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#4f46e5", // Warna Indigo-600
        tabBarInactiveTintColor: "#94a3b8", // Warna Slate-400
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: "#f1f5f9", // Slate-100
          backgroundColor: "white",
          elevation: 0, // Hilangkan shadow bawaan Android agar lebih flat ala iOS
        },
        headerStyle: {
          backgroundColor: "#f8fafc", // Slate-50 (Warna background utama)
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTitleStyle: {
          fontWeight: "bold",
          fontSize: 24,
          color: "#1e293b", // Slate-800
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Tugas Harian",
          tabBarIcon: ({ color }) => <Feather name="check-circle" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
          tabBarIcon: ({ color }) => <Feather name="user" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}