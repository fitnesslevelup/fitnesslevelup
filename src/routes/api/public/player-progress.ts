import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiGet, apiHandlers, apiPut } from "@/lib/api-route";
import { apiError } from "@/lib/api-route";

const QuestId = z.enum(["push", "core", "legs", "cross"]);
const GameState = z.object({
  version: z.literal(1),
  name: z.string().max(120),
  levelIndex: z.number().int().min(0).max(26),
  xp: z.number().int().min(0),
  totalXp: z.number().int().min(0),
  statPoints: z.object({
    STR: z.number().int().min(0),
    VIT: z.number().int().min(0),
    AGI: z.number().int().min(0),
    END: z.number().int().min(0),
  }),
  perPoints: z.number().int().min(0),
  poses: z.array(z.number().int().min(0).max(20)),
  streak: z.number().int().min(1),
  bestStreak: z.number().int().min(1),
  daysCleared: z.number().int().min(0),
  currentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  progress: z.object({ push: z.number().int().min(0), core: z.number().int().min(0), legs: z.number().int().min(0), cross: z.number().int().min(0) }),
  completed: z.array(QuestId),
  dayCleared: z.boolean(),
  wall: z.boolean(),
});

export const Route = createFileRoute("/api/public/player-progress")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getPlayerProgress",
        output: z.object({ state: GameState.nullable() }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("player_progress")
            .select("state")
            .eq("user_id", userId)
            .maybeSingle();
          if (error) throw error;
          return { state: data ? GameState.parse(data.state) : null };
        },
      }),
      apiPut({
        name: "savePlayerProgress",
        input: z.object({ state: GameState }),
        output: z.object({ state: GameState }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("player_progress")
            .upsert({ user_id: userId, state: input.state, updated_at: new Date().toISOString() }, { onConflict: "user_id" })
            .select("state")
            .single();
          if (error) throw error;
          return { state: GameState.parse(data.state) };
        },
      }),
      apiDelete({
        name: "deletePlayerAccount",
        input: z.object({}),
        output: z.object({ deleted: z.literal(true) }),
        handler: async ({ userId }) => {
          if (!userId) throw apiError(401, "Sign-in required");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error: progressError } = await supabaseAdmin.from("player_progress").delete().eq("user_id", userId);
          if (progressError) throw progressError;
          const { error: accountError } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (accountError) throw accountError;
          return { deleted: true };
        },
      }),
    ),
  },
});