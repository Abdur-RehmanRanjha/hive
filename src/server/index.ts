import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { createServer, getServerPort } from "@devvit/web/server";

import { hive } from "./routes/hive";
import { menu } from "./routes/menu";
import { triggers } from "./routes/triggers";

const app = new Hono();
const internal = new Hono();

internal.route("/menu", menu);
internal.route("/triggers", triggers);

app.route("/api/hive", hive);
app.route("/internal", internal);

serve({
  fetch: app.fetch,
  createServer,
  port: getServerPort()
});
