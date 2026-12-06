const CPCB_BANDS = [
  { min: 0, max: 50, label: "Good", color: "#22c55e" },
  { min: 51, max: 100, label: "Satisfactory", color: "#84cc16" },
  { min: 101, max: 200, label: "Moderate", color: "#eab308" },
  { min: 201, max: 300, label: "Poor", color: "#f97316" },
  { min: 301, max: 400, label: "Very Poor", color: "#ef4444" },
  { min: 401, max: 500, label: "Severe", color: "#881337" }
];

const EPA_BANDS = [
  { min: 0, max: 50, label: "Good", color: "#22c55e" },
  { min: 51, max: 100, label: "Moderate", color: "#eab308" },
  { min: 101, max: 150, label: "Unhealthy for Sensitive", color: "#f97316" },
  { min: 151, max: 200, label: "Unhealthy", color: "#ef4444" },
  { min: 201, max: 300, label: "Very Unhealthy", color: "#a855f7" },
  { min: 301, max: 500, label: "Hazardous", color: "#881337" }
];

function calculateCPCB(pm25, pm10) {
  let sub25 = (pm25 / 60) * 100;
  let sub10 = (pm10 / 100) * 100;
  let score = Math.round(Math.max(sub25, sub10));
  let band = CPCB_BANDS.find(b => score >= b.min && score <= b.max) || CPCB_BANDS[CPCB_BANDS.length - 1];
  return { val: score, label: band.label, color: band.color };
}

function getEPABand(val) {
  let band = EPA_BANDS.find(b => val >= b.min && val <= b.max) || EPA_BANDS[EPA_BANDS.length - 1];
  return { val: Math.round(val), label: band.label, color: band.color };
}

let state = {
  lat: 22.5958,
  lng: 88.3425,
  persona: 'general',
  hourly: [],
  telemetry: {}
};

async function fetchAQIData(lat, lng) {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=pm2_5,pm10,nitrogen_dioxide,carbon_monoxide,ozone,us_aqi&hourly=pm2_5,pm10,us_aqi&timezone=auto`;
    const res = await fetch(url);
    const data = await res.json();
    state.telemetry = data.current;
    state.hourly = data.hourly;
    updateUI();
  } catch (err) {
    console.error("Fetch error:", err);
  }
}

function updateUI() {
  const { pm2_5, pm10, nitrogen_dioxide, carbon_monoxide, ozone, us_aqi } = state.telemetry;
  document.getElementById('pm25Val').textContent = pm2_5 ?? '--';
  document.getElementById('pm10Val').textContent = pm10 ?? '--';
  document.getElementById('no2Val').textContent = nitrogen_dioxide ?? '--';
  document.getElementById('coVal').textContent = carbon_monoxide ?? '--';
  document.getElementById('o3Val').textContent = ozone ?? '--';

  const cpcb = calculateCPCB(pm2_5 || 0, pm10 || 0);
  document.getElementById('cpcbVal').textContent = cpcb.val;
  document.getElementById('cpcbBadge').textContent = cpcb.label;
  document.getElementById('cpcbBadge').style.backgroundColor = cpcb.color;
  document.getElementById('cpcbDesc').textContent = `Sub-index calculated from live PM2.5 (${pm2_5}) & PM10 (${pm10})`;

  const epa = getEPABand(us_aqi || 0);
  document.getElementById('epaVal').textContent = epa.val;
  document.getElementById('epaBadge').textContent = epa.label;
  document.getElementById('epaBadge').style.backgroundColor = epa.color;
  document.getElementById('epaDesc').textContent = `US EPA Standard Index`;

  updateDecisions(cpcb.val);
  renderChart();
}

function updateDecisions(aqiVal) {
  let vent = "Keep windows closed during early morning thermal inversion (6 AM - 9 AM). Open briefly between 1 PM - 3 PM.";
  let mask = aqiVal > 150 ? "Mandatory N95 / P100 respirator required outdoor." : "Optional outdoors, recommended near heavy traffic.";
  let exercise = aqiVal > 200 ? "Avoid outdoor exercises completely. Shift to indoor workout." : "Moderate outdoor activities permitted in afternoon.";
  let indoor = "Run HEPA air purifier on sleep/high mode. Avoid burning incense or candles.";

  if (state.persona === 'vulnerable') {
    mask = "Strictly mandatory N95 indoors without purifier and outdoors.";
    exercise = "Strictly ZERO outdoor exposure. Maintain inhalers ready.";
  } else if (state.persona === 'children') {
    exercise = "No outdoor playground activity today. Keep indoor air filtered.";
  }

  document.getElementById('decVent').textContent = vent;
  document.getElementById('decMask').textContent = mask;
  document.getElementById('decExercise').textContent = exercise;
  document.getElementById('decIndoor').textContent = indoor;
}

function renderChart() {
  const canvas = document.getElementById('forecastChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const pmData = state.hourly.pm2_5 ? state.hourly.pm2_5.slice(0, 24) : [];
  if (pmData.length === 0) return;

  const maxVal = Math.max(...pmData, 100);
  const stepX = (canvas.width - 60) / (pmData.length - 1);
  
  ctx.beginPath();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  pmData.forEach((val, idx) => {
    let x = 40 + idx * stepX;
    let y = canvas.height - 40 - (val / maxVal) * (canvas.height - 80);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.fillText("24-Hour PM2.5 Forecast (µg/m³)", 40, 20);
}

document.getElementById('citySelect').addEventListener('change', (e) => {
  if (e.target.value === 'custom') {
    document.getElementById('customCoordsGroup').style.display = 'flex';
  } else {
    document.getElementById('customCoordsGroup').style.display = 'none';
    const [lat, lng] = e.target.value.split(',').map(Number);
    state.lat = lat; state.lng = lng;
    fetchAQIData(lat, lng);
  }
});

document.getElementById('personaSelect').addEventListener('change', (e) => {
  state.persona = e.target.value;
  updateUI();
});

document.getElementById('themeToggle').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  document.getElementById('themeToggle').textContent = next === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
});

document.getElementById('downloadPlanBtn').addEventListener('click', () => {
  const plan = `URBAN AIR QUALITY DEFENSE ACTION PLAN\nLocation: ${state.lat}, ${state.lng}\nPersona: ${state.persona}\nCPCB NAQI: ${document.getElementById('cpcbVal').textContent}\nEPA AQI: ${document.getElementById('epaVal').textContent}\nGenerated for Rohan Giri's Family Clean-Air Action Plan.`;
  const blob = new Blob([plan], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Clean_Air_Action_Plan.txt';
  a.click();
});

document.getElementById('sendChatBtn').addEventListener('click', handleChat);

async function handleChat() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;
  
  const box = document.getElementById('chatBox');
  box.innerHTML += `<div class="chat-msg user-msg">${msg}</div>`;
  input.value = '';

  const apiKey = document.getElementById('geminiApiKey').value || localStorage.getItem('gemini_api_key');
  if (apiKey) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: msg }] }] })
      });
      const data = await res.json();
      const reply = data.candidates[0].content.parts[0].text;
      box.innerHTML += `<div class="chat-msg bot-msg">${reply}</div>`;
      return;
    } catch (e) {
      console.log("Gemini API error, using offline fallback:", e);
    }
  }

  let reply = "Based on winter smog rules: Ensure HEPA purifiers are active. Keep windows closed during early morning inversion peaks. Wear N95 masks when outdoor PM2.5 exceeds 60 µg/m³.";
  box.innerHTML += `<div class="chat-msg bot-msg">${reply}</div>`;
  box.scrollTop = box.scrollHeight;
}

fetchAQIData(state.lat, state.lng);
