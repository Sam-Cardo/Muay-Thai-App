import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";

// Register screen that allows users to create a new account by providing their first name, last name, email, and password. 
// The registration details are sent to the Django backend for account creation.
export default function RegisterScreen() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

// Function to handle user registration by sending a POST request to the Django backend with the provided details.
async function register() {
  if (!firstName || !lastName || !email || !password || !confirmPassword) {
    Alert.alert("Error", "Please fill in all fields.");
    return;
  }

  // Checks if the password and confirm password fields match. If they don't, an error alert is shown.
  if (password !== confirmPassword) {
    Alert.alert("Error", "Passwords do not match.");
    return;
  }

  // Sends a POST request to the Django backend to create a new user account with the provided details. If successful,
  // the user is redirected to the sign-in screen; otherwise, an error alert is shown.
  try {
    const response = await fetch("http://10.0.0.34:8000/api/register/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        email: email,
        password: password,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      Alert.alert("Success", "Account created successfully.", [
        {
          text: "OK",
          onPress: () => router.replace("/sign-in"),
        },
      ]);
    } else {
      Alert.alert("Registration Failed", data.error || "Something went wrong.");
    }
  } catch (error) {
    Alert.alert("Error", "Could not connect to the server.");
  }
}


// Renders the Register screen with input fields for first name, last name, email, password, confirm password, a register button, and a link to the sign-in screen.
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>MUAY<Text style={styles.red}>PRO</Text></Text>
      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Join MuayPro</Text>

      <TextInput
        style={styles.input}
        placeholder="First Name"
        placeholderTextColor="#888"
        value={firstName}
        onChangeText={setFirstName}
      />

      <TextInput
        style={styles.input}
        placeholder="Last Name"
        placeholderTextColor="#888"
        value={lastName}
        onChangeText={setLastName}
      />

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

      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        placeholderTextColor="#888"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />

      <Pressable style={styles.button} onPress={register}>
        <Text style={styles.buttonText}>Register</Text>
      </Pressable>

      <Pressable onPress={() => router.push("/sign-in")}>
        <Text style={styles.link}>
          Already have an account? <Text style={styles.red}>Sign In</Text>
        </Text>
      </Pressable>
    </View>
  );
}

// Styles for the Register screen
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