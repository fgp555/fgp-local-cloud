import { useState } from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert } from "react-native";
import AppButton from "./ui/AppButton";

type Props = {
  file: {
    name: string;
    size: number;
  };
  onDownload: (file: any) => Promise<void>;
};

export default function FileCard({ file, onDownload }: Props) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    try {
      setDownloading(true);
      await onDownload(file);
      Alert.alert("Success", "Archivo descargado");
    } catch (err) {
      console.error(err);
      Alert.alert("Error", String(err));
    } finally {
      setDownloading(false);
    }
  }

  function formatFileSize(bytes: number) {
    if (bytes >= 1024 * 1024 * 1024) return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";

    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + " MB";

    if (bytes >= 1024) return (bytes / 1024).toFixed(2) + " KB";

    return bytes + " B";
  }
  return (
    <View style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.name}>{file.name}</Text>
        <Text style={styles.size}>{formatFileSize(file.size)}{" "}</Text>
      </View>

      <AppButton title="Descargar" onPress={handleDownload} loading={downloading} size="small" />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 12,
    marginBottom: 10,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    elevation: 2, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  info: {
    flex: 1,
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
  },

  size: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },

  button: {
    backgroundColor: "#2196F3",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
