import { Text, View } from "react-native";
import * as Haptics from "expo-haptics";

import { QuestRow } from "@/components/game/QuestRow";
import { AppScreen, Meter, SectionTitle } from "@/components/system/AppScreen";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { QUEST_IDS, RANK_NAMES, canLog, certifyPose, isComplete, levelInfo, logQuest, pointsPerQuest, poseForLevel, questFor, xpNeeded } from "@/lib/game";
import { actGame, useGame, useGameReady, useStorageFailed } from "@/lib/game-state";

export default function QuestsScreen() {
  const game = useGame();
  const ready = useGameReady();
  const storageFailed = useStorageFailed();
  const { show } = useToast();
  const info = levelInfo(game.levelIndex);
  const pose = poseForLevel(game.levelIndex);
  const target = xpNeeded(game.levelIndex);
  function addReps(id: (typeof QUEST_IDS)[number], amount: number) {
    const result = actGame((current) => logQuest(current, id, amount));
    const questEvent = result.events.find((event) => event.type === "quest");
    const levelEvent = result.events.find((event) => event.type === "levelUp");
    const wallEvent = result.events.find((event) => event.type === "wall");
    const dayEvent = result.events.find((event) => event.type === "dayCleared");
    if (questEvent?.type === "quest") {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      show({ message: `Quest cleared · +${questEvent.points} pts` });
    } else {
      void Haptics.selectionAsync();
    }
    if (dayEvent) show({ message: "All four daily quests cleared · Perception +1" });
    if (levelEvent?.type === "levelUp") show({ message: `Level up · ${levelInfo(levelEvent.levelIndex).label}` });
    if (wallEvent?.type === "wall") show({ message: `Level wall · certify ${wallEvent.pose} to continue` });
  }

  function certify() {
    const result = actGame((current) => certifyPose(current));
    if (result.events.some((event) => event.type === "pose")) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      show({ message: `${pose?.name ?? "Boss Pose"} mastered · Neural Focus +5` });
    }
  }

  const completedCount = game.completed.length;
  const locked = !ready || !canLog(game);

  return (
    <AppScreen title="Daily Quests" kicker="ARISE · SYSTEM TASKS">
      {storageFailed ? (
        <Text className="mb-5 text-sm text-destructive">This phone could not save your training. Check its storage and try again.</Text>
      ) : null}
      <View className="mb-7">
        <View className="mb-3 flex-row items-end justify-between gap-4">
          <View className="flex-1">
            <Text className="text-xs font-semibold tracking-[1.5px] text-muted-foreground">
              {isComplete(game) ? "SHADOW MONARCH" : `${info.rank}-RANK · ${RANK_NAMES[info.rank].toUpperCase()}`}
            </Text>
            <Text className="mt-1 text-xl font-semibold text-foreground">
              {isComplete(game) ? "Mastery complete" : `Level ${info.label}`}
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-lg font-semibold tabular-nums text-primary">{completedCount}/4</Text>
            <Text className="text-xs text-muted-foreground">cleared today</Text>
          </View>
        </View>
        <Meter value={completedCount} max={4} gold={completedCount === 4} />
        <View className="mt-3 flex-row justify-between">
          <Text className="text-sm text-muted-foreground">{game.streak} day streak</Text>
          <Text className="text-sm text-muted-foreground">+{pointsPerQuest(game.levelIndex)} pts per quest</Text>
        </View>
      </View>

      {!ready ? <Text className="mb-4 text-sm text-muted-foreground">Loading your saved training…</Text> : null}

      {game.wall && pose ? (
        <View className="mb-6 rounded-card border border-gold/40 bg-card p-4">
          <Text className="mb-1 text-xs font-semibold tracking-[1.5px] text-gold">LEVEL WALL</Text>
          <Text className="mb-3 text-base font-semibold text-foreground">Certify your {pose.name}</Text>
          <Text className="mb-4 text-sm leading-5 text-muted-foreground">{pose.cue}</Text>
          <Button disabled={!ready} onPress={certify}>
            I can perform the pose
          </Button>
        </View>
      ) : null}

      {isComplete(game) ? (
        <View className="mb-6 rounded-card bg-card p-5">
          <Text className="text-xs font-semibold tracking-[1.5px] text-gold">JOURNEY COMPLETE</Text>
          <Text className="mt-2 text-lg font-semibold text-foreground">You have become the Shadow Monarch.</Text>
        </View>
      ) : (
        <>
          <SectionTitle>TODAY'S TRAINING</SectionTitle>
          <View>
            {QUEST_IDS.map((id) => (
              <QuestRow key={id} game={game} id={id} ready={ready} onAdd={addReps} />
            ))}
          </View>
          {!locked && game.completed.length < 4 ? (
            <Text className="mt-5 text-sm leading-5 text-muted-foreground">
              Four complete days clear this level. Your next level needs {Math.max(0, target - game.xp)} more points.
            </Text>
          ) : null}
          {game.wall ? <Text className="mt-5 text-sm leading-5 text-gold">Daily quests pause at this level until you certify the pose.</Text> : null}
        </>
      )}
    </AppScreen>
  );
}