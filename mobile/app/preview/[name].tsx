// app/preview/[name].tsx

import { useLocalSearchParams } from "expo-router";
import { View, Image } from "react-native";

export default function Preview() {

  const { name } = useLocalSearchParams();

  const url =
    `http://192.168.18.22:3000/stream/${name}`;

  return (
    <View style={{ flex: 1 }}>

      <Image
        source={{ uri: url }}
        style={{ flex: 1 }}
        resizeMode="contain"
      />

    </View>
  );

}