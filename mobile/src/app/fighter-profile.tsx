
import { View, Text, StyleSheet, Pressable, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

const API_URL = "http://10.0.0.34:8000";

// Fighter Profile screen that displays detailed information about a specific fighter.
export default function FighterProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  // Creates a state variable to hold the fighter data but starts off empty until the data is fetched from the API. 
  const [fighter, setFighter] = useState<any>(null);

  // Used this as a reference: https://www.geeksforgeeks.org/reactjs/fetching-data-from-an-api-with-useeffect-and-usestate-hook/
  useEffect(() => {
    fetch(`${API_URL}/api/fighters/${id}/`)
      .then(response => response.json())
      .then(data => setFighter(data))
      .catch(() => Alert.alert("Error", "Could not load fighter."));
  }, [id]);

  if (!fighter) {
    return <Text>Loading fighter...</Text>;
  }

  // Renders the fighter profile with personal information and fight record
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fighter Profile</Text>

      <View style={styles.card}>
        <Text style={styles.name}>{fighter.name}</Text>

        <Text style={styles.sectionTitle}>Personal Information</Text>
        <Text>Date of Birth: {fighter.date_of_birth || "Not available"}</Text>
        <Text>Weight: {fighter.weight_kg ?? "Not available"} KG</Text>
        <Text>Height: {fighter.height_cm ?? "Not available"} CM</Text>
        <Text>Experience: {fighter.experience_level}</Text>

        <Text style={styles.sectionTitle}>Fight Record</Text>
        <Text>Wins: {fighter.wins}</Text>
        <Text>Losses: {fighter.losses}</Text>
        <Text>Draws: {fighter.draws}</Text>
      </View>

      <Pressable style={styles.button} onPress={() => router.back()}>
        <Text style={styles.buttonText}>Go Back</Text>
      </Pressable>
    </View>
  );
}

// Styles for the Fighter Profile screen
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#111",
  },
  title: {
    fontSize: 24,
    color: "#fff",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 5,
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 8,
  },
  button: {
    backgroundColor: "#ff0000",
    padding: 12,
    marginTop: 20,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
