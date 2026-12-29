
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const API_URL = "http://10.0.0.34:8000";

type Fighter = {
  id: number;
  name: string;
  wins: number;
  losses: number;
  draws: number;
  weight_kg: number | null;
};

// Fighters screen that displays a list of fighters and allows navigation to their profiles or adding new fighters.
export default function FightersScreen() {
  const router = useRouter();
  const [fighters, setFighters] = useState<Fighter[]>([]);

  // Gets fighters from the Django API
  const getFighters = async () => {
    try {
      const response = await fetch(`${API_URL}/api/fighters/`);

      if (!response.ok) {
        Alert.alert("Error", "Could not retrieve fighters.");
        return;
      }

      const data = await response.json();
      setFighters(data);
    } catch (error) {
      Alert.alert("Connection Error", "Could not connect to the server.");
    }
  };

  // Refreshes the fighter list whenever this page is opened
  useFocusEffect(
    useCallback(() => {
      getFighters();
    }, [])
  );

  // Renders the fighters list and navigation buttons
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fighters Roster</Text>

      <ScrollView>
        {fighters.map((fighter) => (
          <View key={fighter.id} style={styles.card}>
            <Text style={styles.cardTitle}>{fighter.name}</Text>

            <Text>
              Record: {fighter.wins} Wins - {fighter.losses} Losses - {fighter.draws} Draws
            </Text>

            <Text>
              Weight: {fighter.weight_kg ?? "Not specified"} KG
            </Text>

            <Pressable
              style={styles.button}
              onPress={() =>
                router.push({
                  pathname: "/fighter-profile",
                  params: { id: fighter.id },
                })
              }
            >
              <Text style={styles.buttonText}>View Profile</Text>
            </Pressable>
          </View>
        ))}

        {fighters.length === 0 && (
          <Text style={styles.emptyText}>No fighters have been added yet.</Text>
        )}

        <Pressable
          style={styles.button}
          onPress={() => router.push("/add-fighter")}
        >
          <Text style={styles.buttonText}>+ Add Fighter</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

// Styles for the Fighters screen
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
    marginVertical: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 10,
    borderRadius: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  button: {
    backgroundColor: "#ff0000",
    padding: 10,
    marginTop: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  emptyText: {
    color: "#aaa",
    marginVertical: 15,
  },
});
