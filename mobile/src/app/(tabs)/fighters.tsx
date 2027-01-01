
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const API_URL = "http://10.0.0.34:8000";

// Type definition for a Fighter object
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

  // Deletes a fighter from the Django database 
function deleteFighter(id: number) {
  Alert.alert(
    "Delete Fighter",
    "Are you sure you want to delete this fighter?", // Confirmation alert before deleting a fighter
    [
      {
        text: "Cancel", // alert button to cancel the deletion
        style: "cancel",
      },
      {
        text: "Delete", // alert button to confirm the deletion
        style: "destructive",

        // When the user confirms the deletion, this function sends a DELETE request to the Django API to remove the fighter from the database.
        // If successful, it refreshes the list of fighters. If there's an error, it alerts the user.
        onPress: async () => {
          try {
            const response = await fetch(
              `${API_URL}/api/fighters/${id}/`,
              {
                method: "DELETE",
              }
            );

            if (!response.ok) {
              const data = await response.json();
              Alert.alert("Error", JSON.stringify(data));
              return;
            }

            await getFighters();
          } catch {
            Alert.alert("Error", "Could not connect to the server.");
          }
        },
      },
    ]
  );
}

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
        {fighters.map((fighter) => ( // goes through the list of fighters and displays their information in a card format
          <View key={fighter.id} style={styles.card}>
            <Text style={styles.cardTitle}>{fighter.name}</Text>

            <Text>
              Record: {fighter.wins} Wins - {fighter.losses} Losses - {fighter.draws} Draws
            </Text>

            <Text>
              Weight: {fighter.weight_kg ?? "Not specified"} KG
            </Text>

            <Pressable
              style={styles.button} // a button that navigates to the fighter's profile screen, passing the fighter's ID as a parameter.
              onPress={() =>
                router.push({
                  pathname: "/fighter-profile",
                  params: { id: fighter.id },
                })
              }
            >
              <Text style={styles.buttonText}>View Profile</Text>
            </Pressable>
            <Pressable
              style={styles.button}
              onPress={() =>
                router.push({ // an button that navigates to the edit fighter screen, passing the fighter's ID as a parameter.
                  pathname: "/edit-fighter",
                  params: { id: fighter.id },
                })
              }
            >
              <Text style={styles.buttonText}>Edit Fighter</Text>
            </Pressable>

            <Pressable
              style={styles.deleteButton} // a button that triggers the deleteFighter function, allowing the user to delete the fighter from the database.
              onPress={() => deleteFighter(fighter.id)}
            >
              <Text style={styles.buttonText}>Delete Fighter</Text>
            </Pressable>
          </View>
        ))}

        {fighters.length === 0 && ( // If there are no fighters in the database, display a message indicating that no fighters have been added yet.
          <Text style={styles.emptyText}>No fighters have been added yet.</Text>
        )}

        <Pressable
          style={styles.button} // a button that navigates to the add fighter screen, allowing the user to add a new fighter to the database.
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
  deleteButton: {
  backgroundColor: "#900",
  padding: 10,
  marginTop: 10,
  alignItems: "center",
},
});
