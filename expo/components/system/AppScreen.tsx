import type { ReactNode } from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

export function AppScreen({ title, kicker, children }: { title: string; kicker?: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const tabClearance = useTabBarClearance();
  const top = Platform.OS === "ios" ? 0 : insets.top + 16;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: top, paddingHorizontal: 20, paddingBottom: 24 + tabClearance }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View className="mb-8">
        {kicker ? <Text className="mb-2 text-xs font-semibold tracking-[2px] text-primary">{kicker}</Text> : null}
        <Text className="text-[28px] font-semibold leading-9 text-foreground">{title}</Text>
      </View>
      {children}
    </ScrollView>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return <Text className="mb-3 text-xs font-semibold tracking-[1.5px] text-muted-foreground">{children}</Text>;
}

export function Meter({ value, max, gold = false }: { value: number; max: number; gold?: boolean }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: Math.min(max, value) }}
      className="h-2 overflow-hidden rounded-full bg-secondary"
    >
      <View className={`h-full rounded-full ${gold ? "bg-gold" : "bg-primary"}`} style={{ width: `${percent}%` }} />
    </View>
  );
}