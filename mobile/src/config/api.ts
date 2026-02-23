// mobile\src\config\api.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "api_url";

const DEFAULT_API_URL = "http://192.168.18.22:3000";

let API_URL = DEFAULT_API_URL;

export async function loadApiUrl() {
  const saved = await AsyncStorage.getItem(KEY);

  if (saved) {
    API_URL = saved;
  }
  console.log("API_URL", API_URL);

  return API_URL;
}

export async function setApiUrl(url: string) {
  API_URL = url;
  await AsyncStorage.setItem(KEY, url);
}

export function getApiUrl() {
  return API_URL;
}
