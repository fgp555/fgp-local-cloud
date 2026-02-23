import { getApiUrl } from "../config/api";
import { File, Paths } from "expo-file-system";
import { StorageAccessFramework } from "expo-file-system/legacy";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "download_directory_uri";

let token: string | null = null;

function getUniqueName(filename: string, index: number) {
  const dot = filename.lastIndexOf(".");
  if (dot === -1) return `${filename} (${index})`;
  const name = filename.substring(0, dot);
  const ext = filename.substring(dot);
  return `${name} (${index})${ext}`;
}

async function fileExists(directoryUri: string, filename: string) {
  const files = await StorageAccessFramework.readDirectoryAsync(directoryUri);
  return files.some((uri) => uri.endsWith("/" + filename));
}

async function getSavedDirectoryUri(): Promise<string | null> {
  return AsyncStorage.getItem(STORAGE_KEY);
}

async function saveDirectoryUri(uri: string) {
  await AsyncStorage.setItem(STORAGE_KEY, uri);
}

async function requestDirectoryOnce(): Promise<string> {
  const saved = await getSavedDirectoryUri();
  if (saved) return saved;

  const permissions = await StorageAccessFramework.requestDirectoryPermissionsAsync();
  if (!permissions.granted) throw new Error("Permiso denegado");

  await saveDirectoryUri(permissions.directoryUri);
  return permissions.directoryUri;
}

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(`${getApiUrl()}/${path}`, {
    // ✅ llamamos getApiUrl()
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: token ? `Bearer ${token}` : "",
    },
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const cloud = {
  login: async () => {
    if (token) return;

    const data = await request("login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "123456" }),
    });

    token = data.token;
  },

  listFiles: async () => request("files"),

  uploadFile: (file: any, onProgress: (percent: number) => void) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${getApiUrl()}/upload`); // ✅ llamada correcta
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress((e.loaded / e.total) * 100);
      };

      xhr.onload = () => {
        if (xhr.status === 200) resolve(JSON.parse(xhr.response));
        else reject(xhr.response);
      };

      xhr.onerror = reject;

      const form = new FormData();
      form.append("file", {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || "application/octet-stream",
      } as any);

      xhr.send(form);
    }),

  downloadFile: async (filename: string) => {
    const directoryUri = await requestDirectoryOnce();

    let finalName = filename;
    let index = 1;
    while (await fileExists(directoryUri, finalName)) {
      finalName = getUniqueName(filename, index);
      index++;
    }

    const tempFile = new File(Paths.cache, finalName);
    if (tempFile.exists) await tempFile.delete();

    const encodedFilename = encodeURIComponent(filename);

    await File.downloadFileAsync(`${getApiUrl()}/files/${encodedFilename}`, tempFile, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const base64 = await tempFile.base64();
    const newFileUri = await StorageAccessFramework.createFileAsync(
      directoryUri,
      finalName,
      "application/octet-stream",
    );

    await StorageAccessFramework.writeAsStringAsync(newFileUri, base64, { encoding: "base64" });

    return newFileUri;
  },

  deleteFile: async (filename: string) => request(`files/${encodeURIComponent(filename)}`, { method: "DELETE" }),

  getStreamUrl: (filename: string) => `${getApiUrl()}/stream/${encodeURIComponent(filename)}?token=${token}`,
};
