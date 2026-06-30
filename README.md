# SpotiFlow - Modern Spotify Song Downloader

SpotiFlow is a sleek, modern, mobile-responsive web application designed to convert and download high-quality Spotify tracks. Built purely with semantic HTML5, custom CSS (vanilla), and asynchronous JavaScript, it utilizes a premium glassmorphic UI, dynamic floating light effects, smooth micro-animations, and custom notification systems.

---

## 📂 Project Structure

```text
c:\n project/
├── index.html        # Main HTML5 layout (semantic nodes, SVG assets, SEO configured)
├── style.css         # UI aesthetics, animations, glassmorphism design tokens
├── script.js        # Core app controller, validation, and RapidAPI integration
├── config.js         # Decoupled API authentication configuration
└── README.md         # Documentation and guide (this file)
```

---

## 🔑 How to Get a RapidAPI Key

SpotiFlow calls the **Spotify Downloader** API hosted on the RapidAPI platform. Follow these steps to obtain a key:

1. **Sign Up or Log In:** Go to [RapidAPI](https://rapidapi.com/) and create a free developer account or sign in to your existing one.
2. **Search for the API:** In the search bar on the RapidAPI homepage, type `"Spotify Downloader"` and look for the one developed by **lod-ce** (which corresponds to the host `spotify-downloader9.p.rapidapi.com`). Alternatively, you can subscribe to any other popular Spotify Downloader API.
3. **Subscribe to a Plan:** Click on the **"Pricing"** tab. Most providers offer a **Free Tier** (e.g., 20 or 50 free requests per day, ideal for testing and personal development). Click "Subscribe".
4. **Retrieve Credentials:** 
   - Navigate back to the **"Endpoints"** tab.
   - Look at the panel on the right (the Code Snippets section).
   - Locate the header parameters `x-rapidapi-key`. Copy this key (it is a long alphanumeric string).

---

## ⚙️ How to Configure the API

To bind your RapidAPI key to SpotiFlow:

1. Open [config.js](file:///c:/n%20project/config.js) in your text editor.
2. Locate the `RAPID_API_KEY` placeholder:
   ```javascript
   RAPID_API_KEY: 'YOUR_RAPIDAPI_KEY_HERE',
   ```
3. Replace `'YOUR_RAPIDAPI_KEY_HERE'` with the key you copied in the previous step. For example:
   ```javascript
   RAPID_API_KEY: 'abc123xyz456...your-key...',
   ```
4. Save the file.
5. *(Optional)* If you decided to use a different Spotify Downloader API on RapidAPI, you can also modify `RAPID_API_HOST` and `RAPID_API_BASE_URL` in the same configuration object.

> [!NOTE]
> The JavaScript file `script.js` contains a built-in warning banner. If the API key is not configured or left as default, a message will instruct you to set it up before testing.

---

## 🚀 How to Run the Project Locally

Because the application uses modern JavaScript modules and requests data from an external HTTP API (CORS policies apply), running the app through a local web server is highly recommended for the best experience.

### Option 1: VS Code Live Server (Easiest)
If you are using Visual Studio Code:
1. Open the project folder in VS Code.
2. Install the **"Live Server"** extension by Ritwick Dey.
3. Click the **"Go Live"** button in the status bar at the bottom right, or right-click `index.html` and choose **"Open with Live Server"**.

### Option 2: Using Node.js and HTTP Server (Terminal)
If you have Node.js installed, you can launch a lightweight local server:
1. Open your terminal in the project directory.
2. Run one of the following commands:
   ```bash
   # Run without installing using npx
   npx http-server .
   
   # Or using another server
   npx live-server .
   ```
3. Open your browser and navigate to `http://localhost:8080` (or the port specified in the terminal).

### Option 3: Double-Click index.html (Alternative)
You can directly double-click the `index.html` file to run it locally as a file system page. However, some browsers may restrict certain clipboard functions or local storage operations under the `file://` protocol.

---

## 🛠️ How Each File Works

### 1. [index.html](file:///c:/n%20project/index.html)
* **Role:** The application skeleton.
* **Layout:** Built semantic elements (`<header>`, `<main>`, `<section>`, `<footer>`) to promote SEO and accessibility. It contains the search input form, loading indicators, conversion results section, descriptive product benefits cards, and a designated container for custom notifications.
* **Assets:** Inline SVGs are used instead of massive font libraries, keeping loading speeds instantaneous and eliminating external layout shifts.

### 2. [style.css](file:///c:/n%20project/style.css)
* **Role:** Design styles and animation.
* **Aesthetics:** Implements HSL variables, dark mode styling, and high-fidelity glassmorphism properties (backdrop filters, transparent borders, radial gradients, inner highlights).
* **Animations:** 
  * Pulse/glow background animations that float slowly in the background.
  * Loading state spinner styled as a vintage vinyl record spinning with a pivoting tonearm.
  * Pulsing audio wave bars showing download activity.
  * Scale-in fade effects for incoming tracks and smooth slide-ins for custom alerts.

### 3. [config.js](file:///c:/n%20project/config.js)
* **Role:** Decoupled config store.
* **Mechanism:** Declares a global configuration object (`CONFIG`) that maps the `RAPID_API_KEY`, `RAPID_API_HOST`, and `RAPID_API_BASE_URL`. This allows you to update your credentials or swap backend APIs without tampering with any core JavaScript logic.

### 4. [script.js](file:///c:/n%20project/script.js)
* **Role:** App controller.
* **Aesthetic Warnings:** Validates the presence of keys on load, showing a banner if missing.
* **Paste Manager:** Connects to the Clipboard API to let users paste URLs with a single click.
* **URL Validator:** Uses regex to confirm that input is a valid Spotify track link (supporting international paths and raw 22-char track IDs) and cleans up query strings before calling the API.
* **Fetch Engine:** Leverages the Fetch API with clean `async/await` syntax.
* **Resilient JSON Parser:** Features a multi-key parser that automatically maps and handles metadata from various Spotify download APIs (recovering titles, artists, covers, durations, and download URLs regardless of specific schema key variations like `artist`, `author`, `artists`, `thumbnail`, `cover`, `url`, or `download_url`).
* **Toast Alert Manager:** Handles interactive notification nodes (success, error, information) that stack and fade away automatically.
