import express from "express";
import path from "node:path";

const app = express();
const PORT = process.env.PORT ?? 3000;

const webDist = path.join(__dirname, "..", "..", "web", "dist");

app.get("/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(express.static(webDist));

app.use((_req, res) => {
  res.sendFile(path.join(webDist, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
