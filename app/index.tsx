import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ActivityIndicator } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useUser } from "./UserContext"; // Import UserContext


export default function index() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // Loading state


const { setUser } = useUser(); // Get setUser function


const handleLogin = async () => {
  if (!username || !password) {
    Alert.alert("Error", "Please enter both username and password");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch("https://lead-manage1-backend.onrender.com/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    console.log("Raw Response:", response); // Log raw response


    const data = await response.json();
    console.log("Login Response:", data); // Debugging
    console.log("Username from API:", data.username);
    if (data.success) {
      console.log("Username from API:", data.username);
      setUser({ username: data.username, role: data.role }); // Store user
      console.log("User Set in Context:", { username: data.username, role: data.role }); // Debugging

      router.push(data.role === "admin" ? "/AdminDashboard" : "/EmployeeDashboard");
    } else {
      Alert.alert("Login Failed", "Invalid credentials");
    }
  } catch (error) {
    console.error("Login Error:", error);
    Alert.alert("Error", "Something went wrong");
  } finally {
    setLoading(false);
  }
};


  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Login</Text>
        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor="#aaaaaa"
          onChangeText={setUsername}
          value={username}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#aaaaaa"
          secureTextEntry
          onChangeText={setPassword}
          value={password}
        />
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.loginText}>Login</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#121212",
    padding: 20,
  },
  formContainer: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#1e1e1e",
    padding: 20,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    padding: 10,
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 8,
    backgroundColor: "#2b2b2b",
    color: "#ffffff",
    marginBottom: 15,
  },
  loginButton: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    width: "100%",
  },
  loginText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
