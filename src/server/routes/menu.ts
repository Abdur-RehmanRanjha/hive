import { Hono } from "hono";
import type { UiResponse } from "@devvit/web/shared";
import { context } from "@devvit/web/server";
import { createHivePost } from "../core/hive-post";

export const menu = new Hono();

menu.post("/post-create", async (c) => {
  try {
    const post = await createHivePost();
    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
        showToast: "Posted today's Hive round."
      },
      200
    );
  } catch (error) {
    console.error(`Error creating Hive post: ${error}`);
    return c.json<UiResponse>(
      { showToast: "Failed to create Hive post" },
      400
    );
  }
});
