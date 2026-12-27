const btn = document.getElementById("capture-btn");
const statusEl = document.getElementById("status");
const catEl = document.getElementById("category");
const noteEl = document.getElementById("note");

btn.addEventListener("click", async () => {
  btn.disabled = true;
  statusEl.textContent = "Capturing active tab...";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url || !tab.url.startsWith("http")) {
      throw new Error("Active tab must be a public http(s) page.");
    }

    const screenshotDataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, {
      format: "png",
    });

    statusEl.textContent = "Uploading to ux.ibars.com/api/ingest...";
    const res = await fetch("https://ux.ibars.com/api/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: tab.url,
        category: catEl.value,
        note: noteEl.value.trim() || undefined,
        screenshotDataUrl,
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

    const inspectUrl = `https://ux.ibars.com/blueprint/${data.blueprint.id}`;
    statusEl.innerHTML = `Saved! <a href="${inspectUrl}" target="_blank">Open ${data.blueprint.id} →</a>`;
  } catch (err) {
    statusEl.textContent = `Error: ${err.message}`;
  } finally {
    btn.disabled = false;
  }
});
