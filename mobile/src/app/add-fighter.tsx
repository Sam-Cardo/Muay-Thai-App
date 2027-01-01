
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";

export default function AddFighterScreen() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [experience, setExperience] = useState("Beginner");
  const [wins, setWins] = useState("0");
  const [losses, setLosses] = useState("0");
  const [draws, setDraws] = useState("0");
  const API_URL = "http://10.0.0.34:8000";

// Function to save the fighter's details to the Django backend
const saveFighter = async () => {
  if (!firstName || !lastName || !dateOfBirth || !weight || !height) {
    Alert.alert("Missing Information", "Please fill in all required fields.");
    return;
  }

  // A try-catch block to handle the API request and response so that we can alert the user if there is an error or if the fighter was saved successfully.
  try {
    const response = await fetch(`${API_URL}/api/fighters/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: `${firstName} ${lastName}`,
        date_of_birth: dateOfBirth,
        weight_kg: parseFloat(weight),
        height_cm: parseFloat(height),
        experience_level: experience,
        wins: parseInt(wins) || 0,
        losses: parseInt(losses) || 0,
        draws: parseInt(draws) || 0,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      Alert.alert("Success", "Fighter saved successfully!");
      router.back();
    } else {
      Alert.alert("Error", JSON.stringify(data));
    }
  } catch (error) {
    Alert.alert("Connection Error", "Could not connect to the server.");
  }
};

// Render the form for adding a new fighter
  return (
    <View style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>Add Fighter</Text>
        <Text style={styles.subtitle}>Enter the fighter's details below.</Text>

        <Text style={styles.label}>First Name</Text>
        <TextInput style={styles.input} 
        placeholder="Enter first name" 
        placeholderTextColor="#888" 
        value={firstName} 
        onChangeText={setFirstName} />

        <Text style={styles.label}>Last Name</Text>
        <TextInput style={styles.input} 
        placeholder="Enter last name" 
        placeholderTextColor="#888" 
        value={lastName} 
        onChangeText={setLastName} />

        <Text style={styles.label}>Date of Birth</Text>
        <TextInput style={styles.input} 
        placeholder="YYYY-MM-DD" 
        placeholderTextColor="#888" 
        value={dateOfBirth} 
        onChangeText={setDateOfBirth} />

        <Text style={styles.label}>Weight (KG)</Text>
        <TextInput style={styles.input} 
        placeholder="Enter weight" 
        placeholderTextColor="#888" 
        keyboardType="decimal-pad" 
        value={weight} 
        onChangeText={setWeight} />

        <Text style={styles.label}>Height (CM)</Text>
        <TextInput style={styles.input} 
        placeholder="Enter height" 
        placeholderTextColor="#888" 
        keyboardType="numeric" 
        value={height} 
        onChangeText={setHeight} />

        <Text style={styles.label}>Experience Level</Text>
        <View style={styles.experienceContainer}>
          {["Beginner", "Intermediate", "Advanced"].map((level) => (
            <Pressable
              key={level}
              style={[
                styles.experienceButton,
                experience === level && styles.selectedExperience,
              ]}
              onPress={() => setExperience(level)}
            >
              <Text style={styles.buttonText}>{level}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Fight Record</Text>
        <TextInput style={styles.input}
        placeholder="Wins" 
        placeholderTextColor="#888" 
        keyboardType="numeric" 
        value={wins} 
        onChangeText={setWins} />

        <TextInput style={styles.input} 
        placeholder="Losses" 
        placeholderTextColor="#888" 
        keyboardType="numeric" 
        value={losses} 
        onChangeText={setLosses} />

        <TextInput style={styles.input}
         placeholder="Draws" 
         placeholderTextColor="#888" 
         keyboardType="numeric" 
         value={draws} 
         onChangeText={setDraws} />

        <Pressable style={styles.saveButton} onPress={saveFighter}>
          <Text style={styles.buttonText}>Save Fighter</Text>
        </Pressable>

        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Back</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

// Styles for the Add Fighter screen
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    paddingTop: 60,
    backgroundColor: "#111",
  },
  title: {
    fontSize: 24,
    color: "#fff",
    marginVertical: 10,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#aaa",
    marginBottom: 20,
  },
  label: {
    color: "#fff",
    marginTop: 12,
    marginBottom: 5,
  },
  input: {
    backgroundColor: "#eee",
    padding: 12,
    marginBottom: 8,
    borderRadius: 3,
    color: "#000",
  },
  experienceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  experienceButton: {
    backgroundColor: "#444",
    padding: 10,
    borderRadius: 3,
  },
  selectedExperience: {
    backgroundColor: "#28754A",
  },
  saveButton: {
    backgroundColor: "#ff0000",
    padding: 14,
    marginTop: 20,
    alignItems: "center",
  },
  backButton: {
    backgroundColor: "#444",
    padding: 14,
    marginTop: 10,
    marginBottom: 30,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
