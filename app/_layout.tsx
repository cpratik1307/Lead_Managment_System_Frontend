import { ThemeProvider, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { Stack } from "expo-router";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserProvider } from "./UserContext";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <UserProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Login Screen as Entry Point */}
        <Stack.Screen name="index" />

        {/* Dashboards for Different Roles */}
        <Stack.Screen name="AdminDashboard" />
        <Stack.Screen name="EmployeeDashboard" />
      </Stack>
      </UserProvider>
  );
}
