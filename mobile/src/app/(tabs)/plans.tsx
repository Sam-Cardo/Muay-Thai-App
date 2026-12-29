import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  StyleSheet,
  ScrollView,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import NavigationMenu from "../../components/NavigationMenu";

// Structure of a saved training plan
type TrainingPlan = {
  id: number;
  name: string;
  goal: string;
  plan: string;
};

export default function AITrainingScreen() {
  const [name, setName] = useState("");
  const [weight, setWeight] = useState("");
  const [goal, setGoal] = useState("");
  const [experience, setExperience] = useState("Beginner");
  const [days, setDays] = useState("");
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);

  const [viewingSaved, setViewingSaved] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [savedPlans, setSavedPlans] = useState<TrainingPlan[]>([]);

  // Load saved plans when the screen opens
  useEffect(() => {
    async function loadPlans() {
      try {
        const data = await AsyncStorage.getItem("trainingPlans");

        if (data) {
          setSavedPlans(JSON.parse(data));
        }
      } catch {
        Alert.alert("Error", "Could not load saved plans.");
      }
    }

    loadPlans();
  }, []);

  // Generate a training plan using the Django API
  async function generatePlan() {
    const trainingDays = Number(days);

    if (!name || !weight || !goal || !days) {
      Alert.alert("Error", "Please fill in all details.");
      return;
    }

    if (
      !Number.isInteger(trainingDays) ||
      trainingDays < 1 ||
      trainingDays > 7
    ) {
      Alert.alert("Error", "Enter between 1 and 7 days.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://10.0.0.34:8000/api/training-plans/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            weight,
            goal,
            experience,
            training_days: trainingDays,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Error", data.error || "Could not generate plan.");
        return;
      }

      setPlan(data.training_plan);
    } catch {
      Alert.alert("Error", "Could not connect to Django.");
    } finally {
      setLoading(false);
    }
  }

  // Save the generated plan to local storage
  async function savePlan() {
    const newPlan: TrainingPlan = {
      id: Date.now(),
      name,
      goal,
      plan,
    };

    const updatedPlans = [...savedPlans, newPlan];

    try {
      await AsyncStorage.setItem(
        "trainingPlans",
        JSON.stringify(updatedPlans)
      );

      setSavedPlans(updatedPlans);
      Alert.alert("Success", "Training plan saved!");
    } catch {
      Alert.alert("Error", "Could not save plan.");
    }
  }

  // Open a saved training plan
  function openPlan(item: TrainingPlan) {
    setPlan(item.plan);
    setSelectedPlanId(item.id);
    setViewingSaved(true);
  }

  // Return to the main training planner
  function goBack() {
    setViewingSaved(false);
    setSelectedPlanId(null);
    setPlan("");
  }

  // Delete the selected plan from local storage
  function deletePlan() {
    Alert.alert(
      "Delete Plan",
      "Are you sure you want to delete this training plan?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const updatedPlans = savedPlans.filter(
              (item) => item.id !== selectedPlanId
            );

            try {
              await AsyncStorage.setItem(
                "trainingPlans",
                JSON.stringify(updatedPlans)
              );

              setSavedPlans(updatedPlans);
              goBack();
            } catch {
              Alert.alert("Error", "Could not delete plan.");
            }
          },
        },
      ]
    );
  }

  // Display the selected saved plan
  if (viewingSaved) {
    return (
      <View style={styles.container}>
        <NavigationMenu />

        <ScrollView>
          <Text style={styles.title}>Saved Training Plan</Text>

          <Text style={styles.plan}>{plan}</Text>

          <Pressable style={styles.button} onPress={deletePlan}>
            <Text style={styles.buttonText}>Delete Plan</Text>
          </Pressable>

          <Pressable style={styles.backButton} onPress={goBack}>
            <Text style={styles.buttonText}>Back</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  // Display the main training planner
  return (
    <View style={styles.container}>
      <NavigationMenu />

      <ScrollView>
        <Text style={styles.title}>AI Training Planner</Text>

        <TextInput
          style={styles.input}
          placeholder="Fighter Name"
          placeholderTextColor="#888"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Weight (kg)"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={weight}
          onChangeText={setWeight}
        />

        <TextInput
          style={styles.input}
          placeholder="Training Goal"
          placeholderTextColor="#888"
          value={goal}
          onChangeText={setGoal}
        />

        <Text style={styles.label}>Experience Level</Text>

        <View style={styles.options}>
          {["Beginner", "Intermediate", "Advanced"].map((level) => (
            <Pressable
              key={level}
              style={[
                styles.option,
                experience === level && styles.selected,
              ]}
              onPress={() => setExperience(level)}
            >
              <Text>{level}</Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Training Days (1-7)"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={days}
          onChangeText={setDays}
        />

        <Pressable
          style={styles.button}
          onPress={generatePlan}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Generating..." : "Generate Plan"}
          </Text>
        </Pressable>

        {plan !== "" && (
          <>
            <Text style={styles.plan}>{plan}</Text>

            <Pressable style={styles.button} onPress={savePlan}>
              <Text style={styles.buttonText}>Save Plan</Text>
            </Pressable>
          </>
        )}

        <Text style={styles.label}>Saved Training Plans</Text>

        {savedPlans.length === 0 && (
          <Text style={styles.emptyText}>No saved plans yet.</Text>
        )}

        {savedPlans.map((item) => (
          <Pressable
            key={item.id}
            style={styles.button}
            onPress={() => openPlan(item)}
          >
          <Text style={styles.buttonText}>
            ID: {item.id}
          </Text>

          <Text style={styles.buttonText}>
            {item.name} - {item.goal}
          </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    paddingTop: 60,
    backgroundColor: "#111",
  },

  title: {
    color: "#fff",
    fontSize: 24,
    marginBottom: 20,
  },

  input: {
    backgroundColor: "#fff",
    padding: 12,
    marginTop: 10,
    color: "#000",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#444",
  },

  label: {
    color: "#fff",
    marginTop: 15,
  },

  options: {
    flexDirection: "row",
    marginTop: 10,
  },

  option: {
    backgroundColor: "#eee",
    padding: 10,
    marginRight: 10,
  },

  selected: {
    backgroundColor: "#ff0000",
  },

  button: {
    backgroundColor: "#ff0000",
    padding: 12,
    marginTop: 20,
    alignItems: "center",
  },

  backButton: {
    backgroundColor: "#555",
    padding: 12,
    marginTop: 10,
    marginBottom: 20,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  emptyText: {
    color: "#aaa",
    marginTop: 10,
  },

  plan: {
    color: "#fff",
    fontSize: 15,
    lineHeight: 24,
    marginTop: 20,
    padding: 15,
    backgroundColor: "#222",
    borderRadius: 5,
  },
});