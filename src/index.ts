import app from "./app";

const PORT = process.env.PORT || process.argv[2] || 3000;

app.listen(Number(PORT), "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception thrown:", err);
  process.exit(1);
});

process.on("exit", (code) => {
  console.log(`Process exiting with code ${code}`);
});
