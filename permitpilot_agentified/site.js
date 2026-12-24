export class PermitPilotMount {
  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    let mounted = null;
    let lastError = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      const originalFetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const url = typeof input === "string"
          ? input
          : input instanceof URL
            ? input.href
            : input?.url || String(input);
        try {
          return await originalFetch(input, init);
        } catch (error) {
          const detail = error instanceof Error ? error.message : String(error);
          throw new Error(`Failed to fetch ${url}: ${detail}`);
        }
      };
      try {
        const { boot } = await import("./runtime/index.js");
        mounted = await boot("#agent-app", {
          originUrl: siteBase,
          sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
        });
        break;
      } catch (error) {
        lastError = error;
        if (attempt === 1) await new Promise((resolve) => setTimeout(resolve, 600));
      } finally {
        window.fetch = originalFetch;
      }
    }
    if (mounted) {
      status.textContent = "PermitPilot's source catalog and project-planning actions are connected.";
      return mounted.engine;
    }

    const detail = lastError instanceof Error && lastError.message ? ` ${lastError.message}` : "";
    status.textContent = `The assistant could not load.${detail} The source-linked project planner still works.`;
    console.error("PermitPilot assistant startup failed", lastError);
    return null;
  }
}

if (typeof window !== "undefined") {
  await PermitPilotMount.start();
}
