async function loadSettings() {
    const res = await fetch("/api/getSettings");
    return res.json();
}

async function saveSettings(data) {
    await fetch("/api/saveSettings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    alert("Saved!");
}