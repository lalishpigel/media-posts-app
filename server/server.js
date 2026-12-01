import express from "express";
import cors from "cors";
import { assertServerEnv, config } from "./config/env.js";
import db from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import userRoutes from "./routes/userRoutes.js";
import todoRoutes from "./routes/todoRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import albumRoutes from "./routes/albumRoutes.js";
import photoRoutes from "./routes/photoRoutes.js";

assertServerEnv(); // נכשלים מוקדם ובצורה ברורה אם חסר משתנה סביבה

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: config.clientOrigins }));
app.use(express.json({ limit: "100kb" }));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/users", userRoutes);
app.use("/todos", todoRoutes);
app.use("/posts", postRoutes);
app.use("/comments", commentRoutes);
app.use("/albums", albumRoutes);
app.use("/photos", photoRoutes);

app.use(notFound);
app.use(errorHandler);

try {
  await db.query("SELECT 1");
} catch (err) {
  console.error(`Cannot connect to MySQL: ${err.message}`);
  console.error("Check the MYSQL_* values in server/.env and that MySQL is running.");
  process.exit(1);
}

app.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});
