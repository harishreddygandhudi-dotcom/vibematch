const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwYYUxDD8xVQF9r7n8mxx6RRyDPFzG_as7fbiuI7AsYveJZ8suQBFoGrkkDTpFiopymQw/exec";

export async function sendToSheets(phoneNumber, name, study, summary, duration) {
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: "POST", mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phoneNumber, name, study, summary, duration, status: "completed" }),
    });
  } catch (err) {
    console.error(err);
  }
}
