# RHHS EdTech Grade 6 (JSON-driven)

## Run locally
Just open `index.html` in a browser.

> Note: Some browsers restrict `fetch()` for local files.
If you see a blank page, run a tiny local server:

### Option A (Python)
1) Open terminal in this folder
2) Run:
   python -m http.server 8000
3) Open:
   http://localhost:8000

### Option B (VS Code)
Use the "Live Server" extension.

## Edit content
Edit JSON files in `/data/`:
- `en.json`
- `fr.json`
- `ar.json`

## Teacher mode
Click "Teacher Mode" and enter passcode:
`rhhs`

Change passcode in `/js/app.js`:
`const TEACHER_PASSCODE = "rhhs";`

(It's a simple UI lock, not secure — enough for classroom use.)
