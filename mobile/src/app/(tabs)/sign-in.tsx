import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";

// Sign In screen that allows users to authenticate with their email and password using the Django backend.
export default function SignInScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("Email:");
  const [password, setPassword] = useState("Password:");

  // Function to handle user sign-in by sending a POST request to the Django backend with the provided email and password.
async function signIn() {
  if (!email || !password) {
    Alert.alert("Error", "Please fill in all fields.");
    return;
  }

  // Sends a POST request to the Django backend to authenticate the user with the provided email and password.
  try {
    const response = await fetch("http://10.0.0.34:8000/api/sign-in/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      Alert.alert("Success", "Signed in successfully.", [
        {
          text: "OK",
          onPress: () => router.replace("/"),
        },
      ]);
    } else {
      Alert.alert("Sign In Failed", data.error || "Invalid details.");
    }
  } catch (error) {
    Alert.alert("Error", "Could not connect to the server.");
  }
}

// Renders the Sign In screen with input fields for email and password, a sign-in button, and a link to the registration screen.
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>MUAY<Text style={styles.red}>PRO</Text></Text>
      <Text style={styles.title}>Welcome Back</Text>
      <Text style={styles.subtitle}>Sign in to your account</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#888"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable style={styles.button} onPress={signIn}>
        <Text style={styles.buttonText}>Sign In</Text>
      </Pressable>

      <Pressable onPress={() => router.push("/register")}>
        <Text style={styles.link}>
          Don't have an account? <Text style={styles.red}>Register</Text>
        </Text>
      </Pressable>
    </View>
  );
}

// Styles for the Sign In screen
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111",
    justifyContent: "center",
    padding: 25,
  },
  logo: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 35,
  },
  title: {
    color: "#fff",
    fontSize: 25,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    color: "#888",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 25,
  },
  input: {
    backgroundColor: "#222",
    color: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#e00000",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  link: {
    color: "#aaa",
    textAlign: "center",
    marginTop: 25,
  },
  red: {
    color: "#e00000",
    fontWeight: "bold",
  },
});