import { context, reddit } from "@devvit/web/server";
import { promptForDate, todayUTC } from "../../shared/prompts";

/**
 * Create a new Hive game post for today's prompt.
 * Uses the custom post type registered by the scaffold.
 */
export async function createHivePost() {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error("subredditName is missing from Devvit context");
  }

  const date = todayUTC();
  const prompt = promptForDate(date);

  // The scaffold's createPost helper calls reddit.submitCustomPost with a splash
  // configuration pointing at the app's entrypoints. We mirror that pattern.
  return reddit.submitCustomPost({
    subredditName,
    title: `Hive · ${date} · ${prompt.text}`,
    splash: {
      appIconUri: "logo.png",
      backgroundUri: "splash.png",
      heading: "Hive",
      description: prompt.text,
      buttonLabel: "Play today's round"
    }
  });
}
