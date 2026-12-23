import { Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Meter } from "@/components/system/AppScreen";
import { pointsPerQuest, questFor, type GameState, type QuestId } from "@/lib/game";

export function QuestRow({
  game,
  id,
  ready,
  onAdd,
}: {
  game: GameState;
  id: QuestId;
  ready: boolean;
  onAdd: (id: QuestId, amount: number) => void;
}) {
  const quest = questFor(game.levelIndex, id);
  const value = game.progress[id] ?? 0;
  const done = game.completed.includes(id);
  const locked = !ready || game.wall || game.levelIndex >= 26;
  const title = id === "push" ? "Push-Up" : id === "core" ? "Sit-Up" : id === "legs" ? "Squat" : "Cross Crunch";

  return (
    <View className="border-b-hairline border-border/70 py-5">
      <View className="mb-3 flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1">
          <Text className="mb-1 text-[11px] font-semibold tracking-[1.5px] text-muted-foreground">{title.toUpperCase()}</Text>
          <Text className="text-base font-semibold leading-6 text-foreground">{quest.name}</Text>
        </View>
        <View className="items-end">
          <Text className={`text-lg font-semibold tabular-nums ${done ? "text-gold" : "text-primary"}`}>{value}</Text>
          <Text className="text-xs text-muted-foreground">of {quest.target}</Text>
        </View>
      </View>
      <Meter value={value} max={quest.target} gold={done} />
      <View className="mt-3 flex-row items-center justify-between gap-3">
        {done ? (
          <Text accessibilityRole="text" className="flex-1 text-sm font-semibold text-gold">
            QUEST CLEARED · +{pointsPerQuest(game.levelIndex)} pts
          </Text>
        ) : (
          <Text className="flex-1 text-xs text-muted-foreground">{quest.stat} · +{pointsPerQuest(game.levelIndex)} pts</Text>
        )}
        <View className="flex-row gap-2">
          {!done ? (
            <>
              <Button className="min-w-[48px] px-3 py-2" variant="tinted" disabled={locked} onPress={() => onAdd(id, 5)}>
                +5
              </Button>
              <Button className="min-w-[48px] px-3 py-2" variant="tinted" disabled={locked} onPress={() => onAdd(id, 10)}>
                +10
              </Button>
              <Button className="px-3 py-2" disabled={locked} onPress={() => onAdd(id, quest.target)}>
                Done
              </Button>
            </>
          ) : null}
        </View>
      </View>
    </View>
  );
}