# SafeLink

A one-tap personal safety emergency app built at GDG Brooklyn AI Builder Day 2026.

## What is SafeLink?

SafeLink is a browser-based emergency app designed for situations when you feel unsafe on the street, witness an accident, or need immediate help. One tap starts recording, grabs your live GPS location, and sends everything to emergency services.

### Core features

- **Live GPS tracking** — Location updates continuously and automatically
- **Dual-camera recording** — Records from front and back cameras (saved locally in the app)
- **One-tap dispatch** — Choose Police, Ambulance, or Fire; sends location + recording + emergency description
- **AI dispatch report** — Uses Gemini 3.6 Flash to turn your description into a structured report for responders
- **Call 911 direct** — Red button opens your phone's native dialer pre-filled with 911
- **Simulated precinct dashboard** — Shows what a real dispatcher would see (demo only, no real connection)

## Important: What's Real vs. Simulated

**Real:**
- Camera recording, GPS tracking, face detection
- Emergency description text input
- Gemini API report generation
- One-tap phone dialer to 911

**Simulated for demo purposes:**
- Police/Fire/Ambulance dispatch connections (no real department endpoint)
- Precinct Command View dashboard (concept only)

This is a **proof-of-concept prototype**, not a production emergency app.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (one file, no frameworks)
- **AI:** Google Gemini 3.6 Flash API
- **APIs:** MediaRecorder (browser recording), Geolocation API, FaceDetector API
- **Storage:** IndexedDB (local, per-device only)

## Setup

1. Clone the repo
2. Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com)
3. Add your key to the app (replace `YOUR_API_KEY_HERE` in the HTML)
4. Serve over HTTPS or localhost (camera/geolocation require secure context)
5. Open in a mobile browser

## Usage

1. Allow camera and location permissions when prompted
2. Type an emergency description (optional)
3. Choose Police, Ambulance, or Fire to send an alert
4. Or tap Call 911 Direct to dial 911
5. View saved recordings in the "Saved Video Clips" panel

## Build story

Built solo in ~4 hours at GDG Brooklyn AI Builder Day (July 25, 2026). Started as "what if emergency apps could generate their own dispatch reports?" Learned that most of "send live video to police" isn't possible in a browser, so the whole thing became an exercise in honesty: what's real, what's simulated, and what works actually matters more than what sounds cool.

