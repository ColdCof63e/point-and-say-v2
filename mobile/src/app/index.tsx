import {View, Text} from 'react-native';

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-slate-950 p-6">
      <Text className="text-white text-2xl font-bold">Point and Say v0.1.1</Text>
      <Text className="text-indigo-400 mt-2">Native Wind and Expo Go Ready!</Text>
    </View>
  );
}