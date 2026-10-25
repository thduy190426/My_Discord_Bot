export function initAntiCrash() {
  process.on("unhandledRejection", (reason, promise) => {
    console.error("[Anti-Crash] Unhandled Rejection:", reason);
  });

  process.on("uncaughtException", (err, origin) => {
    console.error(`[Anti-Crash] Uncaught Exception: ${err.message}`, "\nOrigin:", origin);
  });

  process.on("uncaughtExceptionMonitor", (err, origin) => {
    console.error(`[Anti-Crash Monitor] Exception: ${err.message}`);
  });
}
