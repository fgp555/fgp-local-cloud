import { useEffect, useState } from "react";
import { Text, View, FlatList, Button, Alert, RefreshControl, StyleSheet } from "react-native";

import * as DocumentPicker from "expo-document-picker";

import FileCard from "../src/components/FileCard";
import { cloud } from "../src/api/cloud";
import AppButton from "@/src/components/ui/AppButton";
import { loadApiUrl } from "@/src/config/api";
import ApiSettings from "@/src/components/ApiSettings";

export default function Index() {
  const [files, setFiles] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);



  /*
  =========================
  LOAD FILES
  =========================
  */

  async function loadFiles(showRefresh = false) {
    try {
      if (showRefresh) setRefreshing(true);

      const data = await cloud.listFiles();

      setFiles(data);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "No se pudo cargar archivos");
    } finally {
      setRefreshing(false);
    }
  }

  /*
  =========================
  INITIAL LOAD
  =========================
  */

  useEffect(() => {
    async function init() {
      try {
        await cloud.login();
        await loadFiles();
      } catch (err) {
        console.error(err);
        Alert.alert("Error", "No se pudo conectar al servidor");
      } finally {
        setLoading(false);
      }
    }

    init();
  }, []);

  /*
  =========================
  REFRESH
  =========================
  */

  async function refreshFiles() {
    await loadFiles(true);
  }

  /*
  =========================
  UPLOAD
  =========================
  */

  async function pickAndUpload() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: false,
      });

      if (result.canceled) return;

      const file = result.assets[0];

      setUploading(true);
      setProgress(0);

      await cloud.uploadFile(file, (percent: number) => {
        setProgress(percent);
      });

      Alert.alert("Success", "Archivo subido");

      await loadFiles();
    } catch (err) {
      console.error(err);
      Alert.alert("Error", String(err));
    } finally {
      setUploading(false);
    }
  }

  /*
  =========================
  DOWNLOAD
  =========================
  */

  async function downloadFile(file: any) {
    await cloud.downloadFile(file.name);
  }

  /*
  =========================
  LOADING SCREEN
  =========================
  */

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Cargando archivos...</Text>
      </View>
    );
  }

  /*
  =========================
  UI
  =========================
  */

  return (
    <View style={styles.container}>
      <ApiSettings />

      {/* Upload button */}

      <AppButton
        title={uploading ? `Subiendo ${progress.toFixed(0)}%` : "Subir archivo"}
        onPress={pickAndUpload}
        loading={uploading}
      />

      {/* Progress bar */}

      {uploading && (
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      )}

      {/* Files list */}

      <FlatList
        style={styles.list}
        data={files}
        keyExtractor={(item) => item.name}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshFiles} />}
        ListEmptyComponent={<Text style={styles.empty}>No hay archivos</Text>}
        renderItem={({ item }) => <FileCard file={item} onDownload={downloadFile} />}
      />
    </View>
  );
}

/*
=========================
STYLES
=========================
*/

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f2f2f2",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  list: {
    marginTop: 20,
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#666",
  },

  progressBar: {
    marginTop: 10,
    height: 20,
    backgroundColor: "#ddd",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
  },
});
