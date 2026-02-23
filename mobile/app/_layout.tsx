// app\app\_layout.tsx
import { loadApiUrl } from "@/src/config/api";
import { Stack } from "expo-router";
import { useEffect } from "react";

export default function RootLayout() {
  useEffect(() => {
    loadApiUrl();
  }, []);
  return <Stack />;
}
