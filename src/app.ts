import express, { json } from "express";
import cors from "cors";
import morgan from "morgan";
import router from "./vm/routes/vm";
const app = express();

app.use(
  cors({
    origin: "*",
  }),
);
app.use(json());
app.use(morgan("combined"));

app.get("/", (_req, res) => {
  res.send("Welcome to the Cloud Provider API");
});

app.use(router);

export default app;
