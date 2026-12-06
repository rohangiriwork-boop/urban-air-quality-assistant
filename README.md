# Urban Air Quality & Winter Smog Defense Assistant

AI-Powered Urban Air Quality & Winter Smog Defense Assistant built with Google Gemini & Google Antigravity for **PromptWars: Virtual**.

## 🚀 Live Demo
[https://rohangiriwork-boop.github.io/urban-air-quality-assistant/](https://rohangiriwork-boop.github.io/urban-air-quality-assistant/)

---

## 🌬️ Winter Thermal Inversion & Urban Smog Problem
During winter in major North/East Indian metro areas (Kolkata, Howrah, Delhi NCR, Patna, Lucknow), boundary layer temperatures trap particulate pollutants (`PM2.5`, `PM10`) and gases (`NO2`, `CO`, `O3`) near the surface. Atmospheric thermal inversion severely impedes ventilation, leading to hazardous surface-level smog spikes during early morning and late evening hours.

---

## 🏗️ Technical Architecture & Features
1. **Dual-Standard AQI Intelligence Engine:**
   - **Indian CPCB NAQI:** Computes exact sub-indices for Indian standard bands (Good, Satisfactory, Moderate, Poor, Very Poor, Severe).
   - **US EPA AQI:** Side-by-side comparison for international safety benchmarks.
2. **Live Open-Meteo Telemetry Integration:**
   - Real-time weather and air quality API fetching current concentrations and 24-hour hourly trend forecasts.
3. **Actionable Decision Engine:**
   - Evaluates risk across 4 key daily activities based on selected household persona (General Adult, Children, Elderly/Asthma, Outdoor Commuter).
4. **Hybrid Gemini AI Advisor:**
   - Powered by `gemini-2.5-flash` API when an optional API key is configured.
   - Built-in zero-key deterministic expert rule engine fallback for 100% offline resilience.
5. **Progressive Web App (PWA):**
   - Service worker caching (`sw.js`) and manifest (`manifest.json`) for instant installation and offline execution.

---

## 👤 Author
**Rohan Giri**
- GitHub: [https://github.com/rohangiriwork-boop](https://github.com/rohangiriwork-boop)
- LinkedIn: [https://www.linkedin.com/in/rohankumargiri-connect](https://www.linkedin.com/in/rohankumargiri-connect)
