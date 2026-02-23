import { useEffect, useState } from "react";
import { View, Text, TextInput, StyleSheet, Alert } from "react-native";
import { getApiUrl, setApiUrl, loadApiUrl } from "../config/api";
import AppButton from "./ui/AppButton";
import * as Network from "expo-network"; // <-- Expo Network

export default function ApiSettings() {
  const [value, setValue] = useState("");

  useEffect(() => {
    loadApiUrl().then(setValue);
  }, []);

  async function handleSave() {
    try {
      if (!value.startsWith("http")) {
        Alert.alert("Error", "URL inválida");
        return;
      }

      await setApiUrl(value);
      Alert.alert("Success", "API URL guardada");
    } catch (err) {
      Alert.alert("Error", String(err));
    }
  }

  async function handleDetectIP() {
    try {
      // Obtiene la IP local de la red
      const ip = await Network.getIpAddressAsync();
      if (!ip) throw new Error("No se pudo detectar la IP");

      const autoUrl = `http://${ip}:3000`;
      setValue(autoUrl);
      Alert.alert("IP detectada", `API URL configurada: ${autoUrl}`);
    } catch (err) {
      Alert.alert("Error", String(err));
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>API URL</Text>

      <TextInput
        value={value}
        onChangeText={setValue}
        style={styles.input}
        placeholder="http://192.168.1.100:3000"
        autoCapitalize="none"
      />

      <AppButton title="Detectar IP automáticamente" onPress={handleDetectIP} />
      <AppButton title="Guardar" onPress={handleSave} style={{ marginTop: 10 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },

  label: {
    fontWeight: "600",
    marginBottom: 6,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
});
