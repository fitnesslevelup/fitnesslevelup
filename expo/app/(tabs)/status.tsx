import { Text, View } from "react-native";

import { AppScreen, Meter, SectionTitle } from "@/components/system/AppScreen";
import { RANK_NAMES, levelInfo, rivalForLevel, stats, totalXpToFinish, xpNeeded } from "@/lib/game";
import { useGame } from "@/lib/game-state";
import { useCloudSaveStatus } from "@/lib/cloud-sync";

const statOrder = ["STR", "VIT", "AGI", "END", "PER", "FOC"] as const;
const statNames: Record<(typeof statOrder)[number], string> = {
  STR: "Strength",
  VIT: "Vitality",
  AGI: "Agility",
  END: "Endurance",
  PER: "Perception",
  FOC: "Neural Focus",
};

export default function StatusScreen() {
  const game = useGame();
  const cloudStatus = useCloudSaveStatus();
  const info = levelInfo(game.levelIndex);
  const values = stats(game);
  const needed = xpNeeded(game.levelIndex);
  const total = totalXpToFinish();
  const rival = rivalForLevel(game.levelIndex);
  const levelProgress = Math.min(100, (game.xp / needed) * 100);
  const streakLabel = `${game.streak} ${game.streak === 1 ? "day" : "days"}`;

  return (
    <AppScreen title="Player Status" kicker="SYSTEM STATUS">
      <View className="mb-8 border-l-2 border-primary pl-4">
        <Text className="text-xs font-semibold tracking-[1.5px] text-primary">{info.rank}-RANK · {RANK_NAMES[info.rank].toUpperCase()}</Text>
        <Text className="mt-2 text-[34px] font-semibold leading-[42px] text-foreground">{info.label}</Text>
        <Text className="mt-1 text-sm text-muted-foreground">{game.name || "Player"} · {game.daysCleared} full training days</Text>
      </View>

      <View className="mb-8">
        <View className="mb-2 flex-row justify-between">
          <SectionTitle>LEVEL PROGRESS</SectionTitle>
          <Text className="text-xs font-medium tabular-nums text-foreground">{Math.round(levelProgress)}%</Text>
        </View>
        <Meter value={game.xp} max={needed} gold={game.wall} />
        <View className="mt-2 flex-row justify-between">
          <Text className="text-sm tabular-nums text-muted-foreground">{game.xp} / {needed} XP</Text>
          <Text className="text-sm tabular-nums text-muted-foreground">Journey {game.totalXp} / {total}</Text>
        </View>
      </View>

      <View className="mb-8 flex-row gap-8">
        <View className="flex-1">
          <Text className="text-xs font-semibold tracking-[1.5px] text-muted-foreground">STREAK</Text>
          <Text className="mt-1 text-2xl font-semibold tabular-nums text-primary">{streakLabel}</Text>
          <Text className="mt-1 text-xs text-muted-foreground">Best: {game.bestStreak} {game.bestStreak === 1 ? "day" : "days"}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-xs font-semibold tracking-[1.5px] text-muted-foreground">NEXT TARGET</Text>
          <Text className="mt-1 text-lg font-semibold text-foreground">{rival.name}</Text>
          <Text className="mt-1 text-xs text-muted-foreground">{rival.epithet}</Text>
        </View>
      </View>

      <SectionTitle>ATTRIBUTES</SectionTitle>
      <View className="flex-row flex-wrap gap-x-8 gap-y-5">
        {statOrder.map((key) => (
          <View key={key} className="w-[42%] border-b-hairline border-border/70 pb-3">
            <Text className="text-xs font-semibold tracking-[1.5px] text-muted-foreground">{statNames[key].toUpperCase()}</Text>
            <View className="mt-1 flex-row items-baseline gap-2">
              <Text className="text-2xl font-semibold tabular-nums text-foreground">{values[key]}</Text>
              <Text className="text-xs text-primary">{key}</Text>
            </View>
          </View>
        ))}
      </View>

      <Text className="mt-8 text-xs leading-5 text-muted-foreground">
        {cloudStatus === "synced" ? "Your progress is saved online and on this phone." : "Guest progress is saved on this phone. Sign in from Account to restore or sync a web save."}
      </Text>
    </AppScreen>
  );
}