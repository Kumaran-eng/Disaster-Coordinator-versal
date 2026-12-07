<div align="center">

<img src="assets/banner.svg" alt="Community Support: route-aware multi-agent disaster coordination for Wayanad" width="100%">

<br>

**During landslides and floods, picking the closest relief team often sends trucks straight into a blocked bridge.**  
**Community Support connects citizens, relief teams, and local field officers — checking live road hazards before dispatching help.**

<br>

![roles](https://img.shields.io/badge/workspaces-5%20roles-34d399?style=flat-square&labelColor=0b1117)
![routing](https://img.shields.io/badge/routing-hazard--aware-34d399?style=flat-square&labelColor=0b1117)
![python](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white&labelColor=0b1117)
![langgraph](https://img.shields.io/badge/LangGraph-Agentic%20Coordinator-1C3C3C?style=flat-square&logo=langchain&logoColor=white&labelColor=0b1117)
![groq](https://img.shields.io/badge/Groq-gpt--oss--120b-F55036?style=flat-square&labelColor=0b1117)
![gemini](https://img.shields.io/badge/Gemini-Voice%20STT%20%26%20Call-4285F4?style=flat-square&logo=googlegemini&logoColor=white&labelColor=0b1117)
![leaflet](https://img.shields.io/badge/Leaflet-Satellite%20%2B%20Heat-199900?style=flat-square&logo=leaflet&logoColor=white&labelColor=0b1117)
![sqlite](https://img.shields.io/badge/SQLite-Local--First-003B57?style=flat-square&logo=sqlite&logoColor=white&labelColor=0b1117)
![vercel](https://img.shields.io/badge/Vercel-Static%20Demo%20Ready-000000?style=flat-square&logo=vercel&logoColor=white&labelColor=0b1117)

<br>

[**⚡ See it in action**](#-see-it-in-action) &nbsp;·&nbsp;
[**🧭 How it routes**](#-the-dispatch--hazard-pipeline) &nbsp;·&nbsp;
[**🧪 Try it live**](#-try-the-live-demo) &nbsp;·&nbsp;
[**🧠 What is inside**](#-what-is-inside) &nbsp;·&nbsp;
[**🚀 Deploy**](#-deploy-on-vercel-or-run-locally)

<sub>Wayanad District Disaster Coordinator · **People** · **Food Supply** · **Rescue** · **Hospital** · **Local Officer**</sub>

</div>

<br>

> **The hard part isn't classifying a help message. It's dispatching around live road blockages without overwhelming teams.**  
> Most disaster forms just drop requests into a list. **Community Support** cross-checks every dispatch against active Local Officer and citizen hazard reports along each team's travel corridor, splits oversized requests across multiple teams, pairs blocked food/medical trips with Rescue road-clearance tasks, and updates maps in real time.

<br>

## ⚡ See it in action

<table>
<tr>
<td width="50%" valign="top"><img src="assets/people-chat-picker.jpg" alt="People workspace guided Chat popup picker and autonomous rockfall clarification"><br><sub><b>People Chat &amp; Clarification Picker.</b> Citizens tap structured options in the dark glass picker or type freely; when a route is blocked by rockfall, the coordinator asks for clarification and keeps intake moving.</sub></td>
<td width="50%" valign="top"><img src="assets/people-voice-call.jpg" alt="People Voice Call bot screen with live transcript and processing status"><br><sub><b>People Voice Call Bot (`Chat | Call`).</b> Speaks questions aloud, listens to regional replies (English, Tamil, Malayalam, Hindi), extracts category/location/count, and submits automatically.</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="assets/food-route-advisory.png" alt="Food Supply team assignment card with Leaflet map, paired rescue clearance, and route advisory"><br><sub><b>Food Supply &amp; Live Route Advisory (`Chat | Work`).</b> Incoming tasks render a live Leaflet map, paired Rescue clearance status, and a combined Officer + Citizen hazard warning right above Accept/Decline.</sub></td>
<td width="50%" valign="top"><img src="assets/officer-hazard-heatmap.png" alt="Local Officer Report desk with quick incident chips, intensity selector, and Leaflet hazard heatmap"><br><sub><b>Officer Hazard Map &amp; Heatmap (`Chat | Report`).</b> Officers pick incident type, landmark/GPS, and Green/Yellow/Orange/Red intensity — updating map pins, the heat layer, and team route advisories immediately.</sub></td>
</tr>
</table>

<br>

## 🧭 The dispatch & hazard pipeline

<div align="center">
<img src="assets/pipeline.svg" alt="Community Support pipeline: People intake, Triage and Clarify, Officer Hazard Corridor check, Role-Aware Dispatch" width="100%">
</div>

<br>

## 🆚 Naive Nearest-Team AI vs Community Support

| Capability | **Community Support** | Basic Nearest-Team Matcher |
|---|---|---|
| Blocked road between team & victim | **Checks 5 km hazard corridor** and picks unblocked Team B over closer blocked Team A | Sends closer Team A into the landslide |
| Food/Hospital route hits rockfall | **Auto-dispatches paired Rescue clearance** + attaches Route Advisory card | Teams arrive unaware of road blockages |
| Request exceeds one kitchen/ward | **Splits allocation across multiple teams** (e.g., 120 + 80) | Fails or leaves request unmatched |
| Flood vs structural rescue | Matches **`Boats` to floods**, **`Rescue Radar` to structural collapses** | Assigns wrong gear |
| Hospital critical triage | Scales reserved doctors (`N` critical, `⌈N/3⌉` urgent) & **dispatches/returns ambulances** | Ignores doctor-to-patient limits |
| Completed work & cleared roads | **Vanishes from active team inboxes & Officer map** upon completion/clearance | Stale pins clutter live operations |

<br>

## 🧪 Try the live demo

Open `index.html` (or deploy `demo-vercel/` to Vercel) — **open multiple roles in separate tabs** to watch `BroadcastChannel` + `localStorage` sync live across every dashboard:

| Workspace | What to try | What happens live |
|---|---|---|
| **People** (`people.html`) | Use **`Chat`** popup picker or type `"Need food supply for 150 people"` at `meppadi bridge` | Splits allocation across kitchens, pairs a Rescue clearance near the seeded rockfall, and shows circular Send spinner |
| **People Call** (`people.html` → **`Call`**) | Tap **📞 Start voice call**, speak or tap caller chips (*Need flood rescue*, *தமிழ்*) | Multi-turn voice bot extracts help type, location, and count, then auto-dispatches a team |
| **Local Officer** (`officer.html`) | Switch **`Chat \| Report`**. In **`Chat`**, pick *Place → Rockfall → Critical (Red)*. Or click **Mark cleared** in **`Report`** | Heatmap shifts green/yellow/orange/red immediately; clearing removes pins, heat halos, and active team route warnings |
| **Food Supply** (`food.html`) | Inspect capacity bar (`🍚 120`), Route Advisory box, and mini-map. Accept → **Mark complete**. Switch to **`Chat`** to edit availability | Completed tasks disappear from the inbox; editing capacity in `Chat` updates live matching |
| **Rescue** (`rescue.html`) | Send a flood or blocked-road request, then click **Complete & road cleared** on the Rescue card | Flood requests pick `Boats` teams; completing clears nearby Officer map hazards |
| **Hospital** (`hospital.html`) | Send urgent/critical injury request, accept, then **Mark complete** | Reserves beds + doctors, dispatches 1 ambulance (`🚑`), and returns the ambulance to pool on completion |

Click **↺ Reset** in the top-right header of `index.html` anytime between demos to restore the initial Wayanad seed state.

<br>

## 🧠 What is inside

| Component | How it works |
|---|---|
| **Client Demo Engine** (`demo-engine.js`) | Mirrors the full backend triage, Wayanad landmark geocoding (including Tamil/Malayalam names), 2D corridor blockage geometry, multi-team splitting, Rescue/Hospital matching, and `BroadcastChannel` sync in pure JS with zero API keys. |
| **Role Workspace UI** (`app.js`, `styles.css`) | Unified warm-ivory/charcoal/sage interface with top segmented toggles (`Chat \| Work`, `Chat \| Call`, `Chat \| Report`), dark glass `.quick-replies` question pickers, Leaflet maps + heat layers, and circular `.is-loading` spinners across buttons. |
| **Production Backend** *(repo root `backend/`)* | Python HTTP server + SQLite (`community.sqlite3`), **LangGraph** tool-calling coordinator via **Groq (`openai/gpt-oss-120b`)**, **Google Gemini (`gemini-3.5-flash-lite`)** dedicated exclusively to multilingual Voice STT/Call, and SSE live notifications. |

<br>

<details>
<summary><b>🧭 Role-by-role operation guide</b></summary>

<br>

1. **Home (`index.html`)**: Select **People**, **Food supply team**, **Rescue team**, **Hospital team**, or **Local officer**. Click **Switch role** in any header to jump between roles or **↺ Reset** on `index.html` to reset seed data.
2. **People (`people.html`)**:
   - **Guided Intake Picker**: Dark translucent question popup joined to the composer steps through Support Type → Wayanad Landmark/GPS → People Count.
   - **Clarification Loop**: Incomplete requests trigger a targeted follow-up question (`needs_count` / `needs_human`) before dispatching.
   - **Voice (`🎤` & `Call` tab)**: Uses browser `SpeechRecognition` + `speechSynthesis` plus clickable multilingual caller phrases inside the Call panel.
3. **Food / Rescue / Hospital (`food.html`, `rescue.html`, `hospital.html`)**:
   - **`Work` tab (default)**: Shows live remaining capacity bar, incoming assignment cards, route advisories, Leaflet mini-maps, and **Accept / Decline / Mark complete / Complete & road cleared**.
   - **`Chat` tab**: Conversational guided editor for updating team location, resources/equipment, and `Available right now / Paused` status.
4. **Local Officer (`officer.html`)**:
   - **`Report` tab (default)**: Quick incident chips (`▲ Rockfall`, `~ Flooding`, `⛰ Landslide`, `! Blocked road`, `✓ Cleared`), landmark auto-pinning + GPS + map click pinning, `Auto / Low / Medium / High / Critical` heatmap intensity selector, Satellite/Street Leaflet map, and **Mark cleared** list actions.
   - **`Chat` tab**: 3-step popup flow asking **Place/Landmark → What happened → Intensity (Green / Yellow / Orange / Red)** and switching straight to the updated map.

</details>

<details>
<summary><b>📊 Verified checks & test coverage</b></summary>

<br>

| Suite / Check | Scope Verified |
|---|---|
| `demo-engine.js` functional checks | Multi-team split dispatch (`150` food people), paired Rescue clearance near Meppadi bridge, explicit `critical` officer severity, completion & Tamil (`ta-IN`) multilingual voice turn, `resetDemoState()` |
| `node --check` & `HTMLParser` | Clean JS syntax (`app.js`, `demo-engine.js`) and valid HTML across all `demo-vercel/*.html` pages |
| Full-stack backend suites *(repo root)* | `test_agentic_langgraph.py` (6 suites), `test_dispatch_enhanced.py` (12 checks), `test_route_advisories.py` (8 checks), `test_officer_geocode.py` (4 checks), `test_voice_chat.py` (5 checks) |

</details>

<details>
<summary><b>🚀 Deploy on Vercel or run locally</b></summary>

<br>

### Deploy `demo-vercel/` on Vercel (No API Keys Needed)
1. Push this repository to GitHub.
2. In Vercel, create a project with **Root Directory** set to `demo-vercel`, and keep **Framework Preset** as `Other`.
3. Click **Deploy** — [vercel.json](vercel.json) serves all workspaces directly with no API keys required.

### Preview `demo-vercel/` locally
```powershell
python -m http.server 8080 --directory demo-vercel
```
Open `http://127.0.0.1:8080` in your browser.

### Full-stack backend (repo root `backend/` + `public/`)
Configure `GROQ_API_KEY` (agents) and `GEMINI_API_KEY` (voice only) in `.env`, install `requirements.txt`, and run `python -m backend.main`.

</details>
