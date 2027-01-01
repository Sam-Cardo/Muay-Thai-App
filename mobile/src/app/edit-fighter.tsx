import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useState, useEffect } from "react";

const API_URL = "http://10.0.0.34:8000";

// Edit Fighter screen that allows users to update a fighter's details.
export default function EditFighterScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // State variables for fighter details
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [experience, setExperience] = useState("Beginner");
  const [wins, setWins] = useState("0");
  const [losses, setLosses] = useState("0");
  const [draws, setDraws] = useState("0");
  const [loaded, setLoaded] = useState(false);

  // Retrieve the fighter's existing details
  useEffect(() => {
    async function getFighter() {
      try {
        const response = await fetch(`${API_URL}/api/fighters/${id}/`);

        if (!response.ok) {
          Alert.alert("Error", "Could not retrieve fighter.");
          return;
        }

        const data = await response.json();

        // Split the name into first and last names when theres one more than one word, otherwise set last name to empty string.
        const nameParts = data.name.trim().split(/\s+/);

        setFirstName(nameParts[0] || "");
        setLastName(nameParts.slice(1).join(" "));
        setDateOfBirth(data.date_of_birth || "");
        // only set weight and height if they are not null or undefined.
        setWeight(data.weight_kg?.toString() || "");
        setHeight(data.height_cm?.toString() || "");
        setExperience(data.experience_level || "Beginner");
        setWins(data.wins.toString());
        setLosses(data.losses.toString());
        setDraws(data.draws.toString());
        setLoaded(true);
      } catch {
        Alert.alert("Connection Error", "Could not connect to the server.");
      }
    }

    if (id) {
      getFighter();
    }
  }, [id]);

  // Update the fighter's details in Django
  async function updateFighter() {
    if (!firstName || !lastName || !dateOfBirth || !weight || !height) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    // fetch the fighter's current details to compare with the updated details and only send the fields that have changed.
    // This is to prevent overwriting fields that the user did not intend to change.
    try {
      const response = await fetch(`${API_URL}/api/fighters/${id}/`, {
        method: "PATCH",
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

      if (response.ok) {
        Alert.alert("Success", "Fighter updated successfully!");
        router.back();
      } else {
        const data = await response.json();
        Alert.alert("Error", JSON.stringify(data));
      }
    } catch {
      Alert.alert("Connection Error", "Could not connect to the server.");
    }
  }

  // Display a loading message while the fighter's details are being fetched
  if (!loaded) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Edit Fighter</Text>
        <Text style={styles.subtitle}>Loading fighter details...</Text>

        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  // Render the form for editing the fighter's details
  return (
    <View style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>Edit Fighter</Text>

        <Text style={styles.subtitle}>
          Update the fighter's details below.
        </Text>

        <Text style={styles.label}>First Name</Text>
        <TextInput
          style={styles.input}
          value={firstName}
          onChangeText={setFirstName}
        />

        <Text style={styles.label}>Last Name</Text>
        <TextInput
          style={styles.input}
          value={lastName}
          onChangeText={setLastName}
        />

        <Text style={styles.label}>Date of Birth</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#888"
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
        />

        <Text style={styles.label}>Weight (KG)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={weight}
          onChangeText={setWeight}
        />

        <Text style={styles.label}>Height (CM)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={height}
          onChangeText={setHeight}
        />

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

        <TextInput
          style={styles.input}
          placeholder="Wins"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={wins}
          onChangeText={setWins}
        />

        <TextInput
          style={styles.input}
          placeholder="Losses"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={losses}
          onChangeText={setLosses}
        />

        <TextInput
          style={styles.input}
          placeholder="Draws"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={draws}
          onChangeText={setDraws}
        />

        <Pressable style={styles.saveButton} onPress={updateFighter}>
          <Text style={styles.buttonText}>Update Fighter</Text>
        </Pressable>

        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Back</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

// Styles for the Edit Fighter screen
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