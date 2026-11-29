import { Hono } from "hono";
import type { OnAppInstallRequest, TriggerResponse } from "@devvit/web/shared";
import { context } from "@devvit/web/server";
import { createHivePost } from "../core/hive-post";

export const triggers = new Hono();

triggers.post("/on-app-install", async (c) => {
  try {
    const post = await createHivePost();
    const input = await c.req.json<OnAppInstallRequest>();
    return c.json<TriggerResponse>(
      {
        status: "success",
        message: `Hive installed in r/${context.subredditName} · first post id ${post.id} (trigger: ${input.type})`
      },
      200
    );
  } catch (error) {
    console.error(`Error creating Hive post on install: ${error}`);
    return c.json<TriggerResponse>(
      { status: "error", message: "Failed to create Hive post on install" },
      400
    );
  }
});
