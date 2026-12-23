import { FlatList, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { POSES, poseForLevel } from "@/lib/game";
import { useGame } from "@/lib/game-state";

export default function PosesScreen() {
  const game = useGame();
  const insets = useSafeAreaInsets();
  const tabClearance = useTabBarClearance();
  const top = Platform.OS === "ios" ? 0 : insets.top + 16;
  const pendingPose = poseForLevel(game.levelIndex);

  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: top, paddingHorizontal: 20, paddingBottom: 24 + tabClearance }}
      data={POSES}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      keyExtractor={(item, index) => `${index}-${item.name}`}
      renderItem={({ item, index }) => {
        const unlocked = game.poses.includes(index);
        const pending = pendingPose?.index === index && game.wall;
        return (
          <View className={`mb-3 min-h-[132px] flex-1 rounded-card p-4 ${unlocked ? "bg-card" : "bg-secondary/55"}`}>
            <Text className={`text-[11px] font-semibold tracking-[1px] ${unlocked ? "text-gold" : pending ? "text-primary" : "text-muted-foreground"}`}>
              BOSS POSE {String(index + 1).padStart(2, "0")}
            </Text>
            <Text className={`mt-2 text-base font-semibold leading-5 ${unlocked ? "text-foreground" : "text-muted-foreground"}`}>{item.name}</Text>
            <Text className={`mt-auto pt-4 text-xs font-semibold tracking-[1px] ${unlocked ? "text-gold" : pending ? "text-primary" : "text-muted-foreground"}`}>
              {unlocked ? "MASTERED" : pending ? "LEVEL WALL" : "LOCKED"}
            </Text>
          </View>
        );
      }}
      ListHeaderComponent={
        <View className="mb-6">
          <Text className="mb-2 text-xs font-semibold tracking-[2px] text-primary">ARISE · MASTERY GALLERY</Text>
          <Text className="text-[28px] font-semibold leading-9 text-foreground">Boss Poses</Text>
          <Text className="mt-2 text-sm text-muted-foreground">{game.poses.length} of 21 mastered</Text>
        </View>
      }
    />
  );
}