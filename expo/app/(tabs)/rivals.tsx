import { FlatList, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { RIVALS, RANKS, TOTAL_LEVELS, isComplete, levelInfo } from "@/lib/game";
import { useGame } from "@/lib/game-state";

export default function RivalsScreen() {
  const game = useGame();
  const insets = useSafeAreaInsets();
  const tabClearance = useTabBarClearance();
  const top = Platform.OS === "ios" ? 0 : insets.top + 16;
  const rankCounts = RANKS.map((rank) => ({ rank, count: rank === "S" ? 1 : 5 }));
  const defeatedCount = Math.min(game.levelIndex, TOTAL_LEVELS);

  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: top, paddingHorizontal: 20, paddingBottom: 24 + tabClearance }}
      data={RIVALS}
      keyExtractor={(item) => item.name}
      renderItem={({ item, index }) => {
        const defeated = index < defeatedCount;
        const you = !defeated && !isComplete(game) && index === game.levelIndex;
        const info = levelInfo(index);
        return (
          <View className={`border-b-hairline border-border/70 py-4 ${defeated ? "opacity-45" : ""}`}>
            <View className="flex-row items-start justify-between gap-3">
              <View className="min-w-0 flex-1">
                <Text className="mb-1 text-[11px] font-semibold tracking-[1.5px] text-muted-foreground">{info.label} · {info.rank}-RANK</Text>
                <Text className="text-base font-semibold text-foreground">{item.name}</Text>
                <Text className="mt-1 text-sm text-muted-foreground">{item.epithet}</Text>
              </View>
              {you ? (
                <View className="rounded-full bg-primary px-3 py-1.5">
                  <Text className="text-[11px] font-bold tracking-[1px] text-primary-foreground">YOU</Text>
                </View>
              ) : defeated ? (
                <Text className="pt-1 text-xs font-semibold text-muted-foreground">DEFEATED</Text>
              ) : null}
            </View>
          </View>
        );
      }}
      ListHeaderComponent={
        <View className="mb-6">
          <Text className="mb-2 text-xs font-semibold tracking-[2px] text-primary">ARISE · RIVAL BOARD</Text>
          <Text className="text-[28px] font-semibold leading-9 text-foreground">Your next target</Text>
          <Text className="mt-2 text-sm text-muted-foreground">{defeatedCount} of {TOTAL_LEVELS} rivals defeated</Text>
          <View className="mt-5 flex-row flex-wrap gap-2">
            {rankCounts.map(({ rank, count }) => (
              <Text key={rank} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${levelInfo(game.levelIndex).rank === rank ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                {rank} · {count}
              </Text>
            ))}
          </View>
        </View>
      }
    />
  );
}