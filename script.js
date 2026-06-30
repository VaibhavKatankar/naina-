/**
 * SpotiFlow - Spotify Song Downloader Javascript Logic
 * Senior Web Developer Implementation with Robust Error Handling
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const apiWarning = document.getElementById('apiWarning');
    const spotifyUrlInput = document.getElementById('spotifyUrl');
    const pasteBtn = document.getElementById('pasteBtn');
    const clearBtn = document.getElementById('clearBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    
    const loader = document.getElementById('loader');
    const loaderText = document.getElementById('loaderText');
    
    const resultCard = document.getElementById('resultCard');
    const albumCover = document.getElementById('albumCover');
    const songTitle = document.getElementById('songTitle');
    const songArtist = document.getElementById('songArtist');
    const songDuration = document.getElementById('songDuration');
    const songSource = document.getElementById('songSource');
    const previewPlayerSection = document.getElementById('previewPlayerSection');
    const audioPreview = document.getElementById('audioPreview');
    const downloadLinkBtn = document.getElementById('downloadLinkBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    const toastContainer = document.getElementById('toastContainer');
    const inputStatusIcon = document.getElementById('input-status-icon');

    // 1. Initial configuration check
    checkApiConfiguration();

    // 2. Event Listeners
    spotifyUrlInput.addEventListener('input', handleInputState);
    pasteBtn.addEventListener('click', pasteFromClipboard);
    clearBtn.addEventListener('click', clearInput);
    downloadBtn.addEventListener('click', startDownloadProcess);
    resetBtn.addEventListener('click', resetAppToInitialState);

    // Support trigger download on pressing "Enter"
    spotifyUrlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            startDownloadProcess();
        }
    });

    /**
     * Checks if the user has properly configured the config.js file.
     * Shows a warning banner if the default placeholder is still present.
     */
    function checkApiConfiguration() {
        const isConfigMissing = typeof CONFIG === 'undefined';
        const isPlaceholderKey = !isConfigMissing && 
            (CONFIG.RAPID_API_KEY === 'YOUR_RAPIDAPI_KEY_HERE' || CONFIG.RAPID_API_KEY.trim() === '');
            
        if (isConfigMissing || isPlaceholderKey) {
            apiWarning.style.display = 'block';
            showToast('API Key missing. Please update config.js', 'info');
        } else {
            apiWarning.style.display = 'none';
        }
    }

    /**
     * Monitors input content to toggle the "Clear" button and update styling.
     */
    function handleInputState() {
        const value = spotifyUrlInput.value.trim();
        
        if (value.length > 0) {
            clearBtn.style.display = 'flex';
            
            // Live validation check to change input icon color
            if (isValidSpotifyUrl(value)) {
                inputStatusIcon.style.color = 'var(--spotify-green)';
            } else {
                inputStatusIcon.style.color = 'var(--accent-pink)';
            }
        } else {
            clearBtn.style.display = 'none';
            inputStatusIcon.style.color = 'var(--text-muted)';
        }
    }

    /**
     * Pastes text from the clipboard directly into the input field.
     */
    async function pasteFromClipboard() {
        try {
            // Request permission to read clipboard if supported
            if (navigator.clipboard && navigator.clipboard.readText) {
                const text = await navigator.clipboard.readText();
                spotifyUrlInput.value = text;
                handleInputState();
                showToast('Link pasted from clipboard', 'success');
            } else {
                showToast('Clipboard pasting not supported by your browser. Please paste manually.', 'error');
            }
        } catch (err) {
            showToast('Unable to read clipboard. Please paste manually.', 'error');
            console.error('Clipboard reading error:', err);
        }
    }

    /**
     * Clears the search input and resets helper buttons.
     */
    function clearInput() {
        spotifyUrlInput.value = '';
        handleInputState();
        spotifyUrlInput.focus();
    }

    /**
     * Regular Expression to validate Spotify track links.
     * Supports standard open.spotify.com links, track IDs, and international links (e.g. open.spotify.com/intl-es/track/...)
     */
    function isValidSpotifyUrl(url) {
        const cleaned = url.trim();
        // Regex patterns:
        // Matches standard open.spotify.com/track/ID or open.spotify.com/intl-xx/track/ID
        const mainPattern = /^(https?:\/\/)?(open\.)?spotify\.com\/(intl-[a-z]{2}\/)?track\/([a-zA-Z0-9]{22})(\?.*)?$/;
        
        // Matches shorthand track IDs (22-character alphanumeric) directly, just in case
        const rawIdPattern = /^[a-zA-Z0-9]{22}$/;
        
        return mainPattern.test(cleaned) || rawIdPattern.test(cleaned);
    }

    /**
     * Helper to extract the 22-char track ID or clean URL
     */
    function cleanSpotifyUrl(url) {
        const cleaned = url.trim();
        // If it's just the ID
        if (/^[a-zA-Z0-9]{22}$/.test(cleaned)) {
            return `https://open.spotify.com/track/${cleaned}`;
        }
        
        // If it's a link, strip query strings to make request cleaner
        try {
            const urlObj = new URL(cleaned.startsWith('http') ? cleaned : `https://${cleaned}`);
            return `${urlObj.origin}${urlObj.pathname}`;
        } catch (e) {
            return cleaned; // Fallback to raw input
        }
    }

    /**
     * Formats duration. Handles millisecond numbers (e.g. 210000 -> 3:30) or mm:ss string formats.
     */
    function formatDuration(duration) {
        if (!duration) return 'N/A';
        
        if (typeof duration === 'string' && duration.includes(':')) {
            return duration;
        }
        
        const num = Number(duration);
        if (!isNaN(num)) {
            let seconds = num;
            // If the duration is larger than 10000, treat as milliseconds
            if (num > 10000) {
                seconds = Math.floor(num / 1000);
            }
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${mins}:${secs.toString().padStart(2, '0')}`;
        }
        
        return duration;
    }

    /**
     * Triggered when clicking "Download Song"
     */
    async function startDownloadProcess() {
        const rawUrl = spotifyUrlInput.value.trim();
        
        // 1. Validate Input
        if (!rawUrl) {
            showToast('Please enter a Spotify song link', 'error');
            return;
        }
        
        if (!isValidSpotifyUrl(rawUrl)) {
            showToast('Invalid Spotify URL. Please provide a valid track link.', 'error');
            return;
        }

        const cleanUrl = cleanSpotifyUrl(rawUrl);

        // 2. Check API Config Key to determine live or demo mode
        const isConfigMissing = typeof CONFIG === 'undefined';
        const isPlaceholderKey = !isConfigMissing && 
            (CONFIG.RAPID_API_KEY === 'YOUR_RAPIDAPI_KEY_HERE' || CONFIG.RAPID_API_KEY.trim() === '');

        // 3. Update States
        toggleLoadingState(true, 'Initializing connection...');
        resultCard.style.display = 'none';

        try {
            if (isPlaceholderKey) {
                showToast('API Key not set. Running in Demo Mode!', 'info');
                toggleLoadingState(true, 'Simulating cloud decryption...');
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                toggleLoadingState(true, 'Fetching mock track metadata...');
                await new Promise(resolve => setTimeout(resolve, 1200));

                const mockData = {
                    success: true,
                    data: {
                        title: "Blinding Lights",
                        artist: "The Weeknd",
                        thumbnail: "https://i.scdn.co/image/ab67616d0000b273907e87b2cd9e6d41de04cf20", // Real cover URL
                        duration: "3:20",
                        source: "Spotify Demo Mode",
                        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Real open mp3 file for testing download
                        audioPreview: "https://p.scdn.co/mp3-preview/f833583c4a1da81aa8784d14b56a3832aa64af49" // Real Spotify preview link
                    }
                };
                
                displayResults(mockData);
                showToast('Demo Track loaded successfully!', 'success');
            } else {
                toggleLoadingState(true, 'Fetching track metadata from RapidAPI...');
                const songData = await fetchTrackData(cleanUrl);
                
                toggleLoadingState(true, 'Analyzing audio stream...');
                displayResults(songData);
                
                showToast('Track details loaded successfully!', 'success');
            }
        } catch (error) {
            console.error('API Process Error:', error);
            showToast(error.message || 'Failed to download song. Try again later.', 'error');
        } finally {
            toggleLoadingState(false);
        }
    }

    /**
     * Async call to the RapidAPI endpoint
     */
    async function fetchTrackData(trackUrl) {
        const apiKey = CONFIG.RAPID_API_KEY;
        const apiHost = CONFIG.RAPID_API_HOST;
        const baseUrl = CONFIG.RAPID_API_BASE_URL || 'https://spotify-downloader9.p.rapidapi.com';

        // Endpoint construction matching the selected downloader API
        // Format: GET /downloadSong?songId=URL
        const endpoint = `${baseUrl}/downloadSong?songId=${encodeURIComponent(trackUrl)}`;

        const options = {
            method: 'GET',
            headers: {
                'x-rapidapi-key': apiKey,
                'x-rapidapi-host': apiHost
            }
        };

        try {
            const response = await fetch(endpoint, options);
            
            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    throw new Error('Unauthorized RapidAPI Key. Please check your subscription plan.');
                }
                if (response.status === 429) {
                    throw new Error('API Rate limit exceeded. Please wait a moment and try again.');
                }
                throw new Error(`Server returned code ${response.status}`);
            }

            const result = await response.json();
            
            // Check success field returned by Spotify downloaders
            if (result.success === false) {
                throw new Error(result.message || 'API was unable to process this track.');
            }
            
            return result;
        } catch (err) {
            throw new Error(err.message || 'Network request failed. Check internet connection.');
        }
    }

    /**
     * Parses the response (with multiple keys support) and updates the DOM
     */
    function displayResults(response) {
        // Universal parser for multiple Spotify API payloads to prevent breaking
        const payload = response.data || response;
        
        // Match standard returned elements
        const title = payload.title || payload.trackName || payload.metadata?.title || 'Unknown Track';
        const artist = payload.artist || payload.author || payload.artists || payload.metadata?.artists || 'Unknown Artist';
        const thumbnail = payload.thumbnail || payload.cover || payload.metadata?.cover || 'assets/default_art.png';
        const duration = payload.duration || payload.metadata?.duration || '';
        const downloadUrl = payload.url || payload.download_url || payload.link || payload.downloadLink;
        const previewUrl = payload.audioPreview || payload.preview_url || payload.metadata?.preview_url;

        // Populate fields
        songTitle.textContent = title;
        songTitle.title = title; // hover tooltip
        songArtist.textContent = artist;
        songArtist.title = artist;
        songDuration.textContent = formatDuration(duration);
        songSource.textContent = payload.source ? (payload.source.charAt(0).toUpperCase() + payload.source.slice(1)) : 'Spotify Cloud';
        
        // Handle cover fallback using custom image generator link or defaults
        if (thumbnail) {
            albumCover.src = thumbnail;
            albumCover.alt = `Album cover for ${title}`;
        } else {
            albumCover.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%231a1a24"/><text x="50" y="55" font-family="sans-serif" font-size="30" fill="%23555" text-anchor="middle">🎵</text></svg>';
        }

        // Preview Player Management
        if (previewUrl && previewUrl.trim() !== '') {
            audioPreview.src = previewUrl;
            previewPlayerSection.style.display = 'block';
        } else {
            audioPreview.src = '';
            previewPlayerSection.style.display = 'none';
        }

        // Download Link Binding
        if (downloadUrl) {
            downloadLinkBtn.href = downloadUrl;
            downloadLinkBtn.style.display = 'flex';
        } else {
            downloadLinkBtn.removeAttribute('href');
            downloadLinkBtn.style.display = 'none';
            showToast('Warning: Metadata loaded, but direct audio link is unavailable.', 'info');
        }

        // Reveal Card
        resultCard.style.display = 'block';
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    /**
     * Toggles the loader view state
     */
    function toggleLoadingState(isLoading, message = 'Processing...') {
        if (isLoading) {
            loaderText.textContent = message;
            loader.style.display = 'flex';
            downloadBtn.disabled = true;
            downloadBtn.style.opacity = '0.5';
            downloadBtn.style.pointerEvents = 'none';
        } else {
            loader.style.display = 'none';
            downloadBtn.disabled = false;
            downloadBtn.style.opacity = '1';
            downloadBtn.style.pointerEvents = 'auto';
        }
    }

    /**
     * Resets application back to initial state
     */
    function resetAppToInitialState() {
        clearInput();
        resultCard.style.display = 'none';
        audioPreview.pause();
        audioPreview.src = '';
        showToast('App ready for next conversion', 'info');
    }

    /**
     * Toast System
     */
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        if (type === 'error') icon = '❌';
        
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <span class="toast-message">${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Remove toast animation sequence
        setTimeout(() => {
            toast.classList.add('fade-out');
            toast.addEventListener('transitionend', () => {
                toast.remove();
            });
        }, 3500);
    }
});
