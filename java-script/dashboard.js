// Fills every element marked data-stat="..." with live data from this server
function setStat(name, text) {
  document.querySelectorAll(`[data-stat="${name}"]`).forEach((el) => {
    el.textContent = text;
  });
}

async function updateTelemetry() {
  const startTime = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch("/api/telemetry", { signal: controller.signal });
    if (!response.ok) throw new Error("API returned non-200 status");
    const data = await response.json();

    setStat("status", data.status);
    setStat("version", data.version);
    setStat("uptime", data.uptime);
    setStat("ram_usage", data.ram_usage);
    setStat("latency", `${Math.round(performance.now() - startTime)} ms`);

    setTimeout(updateTelemetry, 5000);
  } catch (error) {
    setStat("status", "Offline");
    ["version", "uptime", "ram_usage", "latency"].forEach((name) => setStat(name, "---"));

    // Back off and retry in 30 seconds if failed
    setTimeout(updateTelemetry, 30000);
  } finally {
    clearTimeout(timeoutId);
  }
}

updateTelemetry();
