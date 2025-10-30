// Harmonia Music Application - Main JavaScript File
class HarmoniaApp {
    constructor() {
        this.currentUser = null;
        this.currentSong = null;
        this.isPlaying = false;
        this.currentTime = 0;
        this.volume = 70;
        this.currentView = 'home';
        this.audio = new Audio();
        this.audio.crossOrigin = 'anonymous';
        this.DEFAULT_AUDIO_URL = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
        this.sleepTimer = {
            isActive: false,
            duration: 0,
            fadeOutDuration: 30,
            endTime: null,
            interval: null
        };
        this.journalEntries = [];
        this.favoriteLyrics = new Set();
        this.playlists = [];
        this.songs = [];
        this.albums = [];
        this.searchQuery = '';
        
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.renderPlaylists();
        this.showLoginPage();
        const savedTheme = localStorage.getItem('musicverse_theme');
        if (savedTheme === 'light') document.body.classList.add('theme-light');
        
        // Add global audio error handler
        this.audio.addEventListener('error', (e) => {
            console.error('Audio element error:', e);
            console.error('Current src:', this.audio.src);
            console.error('Error details:', {
                code: this.audio.error?.code,
                message: this.audio.error?.message
            });
            this.showToast('Audio loading error. Please try another song.', 'error');
        });
    }

    async loadData() {
        try {
            // Load songs from backend API
            const songsResponse = await fetch('http://localhost:4000/songs');
            this.songs = (await songsResponse.json()).map(s => ({
                id: s._id || s.id || s.id,
                _id: s._id || s.id,
                title: s.title,
                artist: s.artist,
                album: s.album,
                duration: s.duration,
                coverUrl: s.coverUrl,
                genre: s.genre,
                language: s.language,
                mood: s.mood,
                releaseYear: s.releaseYear,
                audioUrl: s.audioUrl || this.DEFAULT_AUDIO_URL,
                lyrics: s.lyrics || []
            }));
            
            // Load albums from mock data (backend doesn't have albums yet)
            this.albums = mockAlbums || [];
            
            // Load user-specific data if logged in
            const savedUser = localStorage.getItem('musicverse_user');
            if (savedUser) {
                this.currentUser = JSON.parse(savedUser);
                
                // Load user's playlists from backend
                const playlistsResponse = await fetch('http://localhost:4000/playlists', {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('musicverse_token')}`
                    }
                });
                if (playlistsResponse.ok) {
                    const raw = await playlistsResponse.json();
                    this.playlists = raw.map(p => ({
                        id: p._id || p.id,
                        _id: p._id || p.id,
                        name: p.name,
                        description: p.description || '',
                        coverUrl: p.coverUrl || '',
                        isPublic: !!p.isPublic,
                        songs: (p.songs || []).map(s => (typeof s === 'string' ? s : (s._id || s.id))).filter(Boolean),
                        createdAt: p.createdAt
                    }));
                }
                
                // Load user's journal entries from backend
                const journalResponse = await fetch('http://localhost:4000/journal', {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('musicverse_token')}`
                    }
                });
                if (journalResponse.ok) {
                    this.journalEntries = (await journalResponse.json()).map(j => ({
                        id: j._id || j.id,
                        _id: j._id || j.id,
                        songId: (j.songId?._id || j.songId || '').toString(),
                        mood: j.mood,
                        entry: j.entry,
                        tags: j.tags || [],
                        createdAt: j.createdAt
                    }));
                }
            } else {
                // Fallback to mock data if not logged in
                this.playlists = mockPlaylists || [];
                this.journalEntries = mockJournalEntries || [];
            }
            
            // Load favorite lyrics
            const savedLyrics = localStorage.getItem('harmonia_favorite_lyrics');
            if (savedLyrics) {
                this.favoriteLyrics = new Set(JSON.parse(savedLyrics));
            }
        } catch (error) {
            console.error('Error loading data:', error);
            // Fallback to mock data
            this.songs = mockSongs || [];
            this.albums = mockAlbums || [];
            this.playlists = mockPlaylists || [];
            this.journalEntries = mockJournalEntries || [];
        }
    }

    setupEventListeners() {
        // Login/Signup forms
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));
        document.getElementById('demoLoginBtn').addEventListener('click', () => this.handleDemoLogin());
        document.getElementById('demoSignupBtn').addEventListener('click', () => this.handleDemoSignup());

        // Navigation (delegate to sidebar and mobile nav)
        document.body.addEventListener('click', (e) => {
            const target = e.target.closest('[data-view]');
            if (target && (target.classList.contains('nav-item') || target.classList.contains('mobile-nav-item'))) {
                e.preventDefault();
                this.currentView = target.dataset.view;
                this.updateActiveNav();
                this.renderView();
            }
        });

        // Music player controls
        document.getElementById('playPauseBtn').addEventListener('click', () => this.togglePlayPause());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextSong());
        document.getElementById('prevBtn').addEventListener('click', () => this.previousSong());
        document.getElementById('progressBar').addEventListener('input', (e) => this.seekTo(e.target.value));
        document.getElementById('volumeBar').addEventListener('input', (e) => this.setVolume(e.target.value));

        // Player buttons
        document.getElementById('lyricsBtn').addEventListener('click', () => this.showLyrics());
        document.querySelector('.like-btn').addEventListener('click', () => this.toggleLike());

        // Journal functionality
        // Create playlist button
        document.getElementById('createPlaylistBtn').addEventListener('click', () => this.createPlaylist());
        document.getElementById('saveJournal').addEventListener('click', () => this.saveJournalEntry());
        document.getElementById('cancelJournal').addEventListener('click', () => this.hideJournalModal());
        document.getElementById('closeJournalModal').addEventListener('click', () => this.hideJournalModal());

        // Sleep timer functionality
        document.getElementById('startTimer').addEventListener('click', () => this.startSleepTimer());
        document.getElementById('stopTimer').addEventListener('click', () => this.stopSleepTimer());
        document.getElementById('closeSleepTimerModal').addEventListener('click', () => this.hideSleepTimerModal());

        // Lyrics functionality
        document.getElementById('closeLyricsModal').addEventListener('click', () => this.hideLyricsModal());

        // Modal overlays
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });

        // Password toggle
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', (e) => this.togglePasswordVisibility(e));
        });

        // Tab switching
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e));
        });

        // Mobile menu
        document.getElementById('mobileMenuBtn').addEventListener('click', () => this.toggleMobileMenu());

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());

        // Global search
        document.getElementById('globalSearch').addEventListener('input', (e) => this.handleSearch(e.target.value));
    }

    // Authentication Methods
    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            const response = await fetch('http://localhost:4000/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            if (response.ok) {
                const data = await response.json();
                this.currentUser = data.user;
                localStorage.setItem('musicverse_user', JSON.stringify(data.user));
                localStorage.setItem('musicverse_token', data.token);
                this.showMainApp();
                this.showToast('Welcome back! 🎵', 'success');
            } else {
                const error = await response.json();
                this.showToast(error.error || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showToast('Login failed. Please try again.', 'error');
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        
        try {
            const response = await fetch('http://localhost:4000/auth/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });
            
            if (response.ok) {
                const data = await response.json();
                this.currentUser = data.user;
                localStorage.setItem('musicverse_user', JSON.stringify(data.user));
                localStorage.setItem('musicverse_token', data.token);
                this.showMainApp();
                this.showToast(`Welcome to MusicVerse, ${name}! 🎉`, 'success');
            } else {
                const error = await response.json();
                this.showToast(error.error || 'Signup failed', 'error');
            }
        } catch (error) {
            console.error('Signup error:', error);
            this.showToast('Signup failed. Please try again.', 'error');
        }
    }

    handleDemoLogin() {
        this.currentUser = {
            id: 'demo',
            name: 'Demo User',
            email: 'demo@harmonia.com',
            role: 'user'
        };
        this.showMainApp();
        this.showToast('Welcome to the demo! 🎵', 'success');
    }

    handleDemoSignup() {
        this.handleDemoLogin();
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('musicverse_user');
        localStorage.removeItem('musicverse_token');
        this.showLoginPage();
        this.showToast('Logged out successfully', 'info');
    }

    // UI Navigation Methods
    showLoginPage() {
        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
    }

    showMainApp() {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('mainApp').style.display = 'flex';
        this.loadUserData();
        if (this.currentUser) {
            const nameEl = document.querySelector('.user-name');
            const avatarEl = document.querySelector('.user-avatar');
            if (nameEl) nameEl.textContent = this.currentUser.name;
            if (avatarEl) avatarEl.textContent = this.currentUser.name.charAt(0).toUpperCase();
        }
    }

    handleNavigation(e) {
        e.preventDefault();
        const view = e.currentTarget.dataset.view;
        if (view) {
            this.currentView = view;
            this.updateActiveNav();
            this.renderView();
        }
    }

    updateActiveNav() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.view === this.currentView) {
                item.classList.add('active');
            }
        });
    }

    renderView() {
        const container = document.getElementById('viewContainer');
        
        switch (this.currentView) {
            case 'home':
                container.innerHTML = this.renderHomeView();
                this.bindHomeInteractions();
                break;
            case 'search':
                container.innerHTML = this.renderSearchView();
                this.bindSearchInteractions();
                break;
            case 'library':
                container.innerHTML = this.renderLibraryView();
                this.bindLibraryInteractions();
                break;
            case 'journal':
                container.innerHTML = this.renderJournalView();
                this.bindJournalInteractions();
                break;
            case 'sleep-timer':
                this.showSleepTimerModal();
                break;
            case 'lyrics':
                this.showLyrics();
                break;
            case 'settings':
                container.innerHTML = this.renderSettingsView();
                this.bindSettingsInteractions();
                break;
            default:
                container.innerHTML = this.renderHomeView();
                this.bindHomeInteractions();
        }
    }

    // Music Player Methods
    togglePlayPause() {
        this.isPlaying = !this.isPlaying;
        const btn = document.getElementById('playPauseBtn');
        const icon = btn.querySelector('i');
        
        if (this.isPlaying) {
            icon.className = 'fas fa-pause';
            this.startPlayback();
        } else {
            icon.className = 'fas fa-play';
            this.pausePlayback();
        }
    }

    startPlayback() {
        if (!this.currentSong) {
            this.currentSong = this.songs[0];
            this.updatePlayerInfo();
        }
        
        const src = this.currentSong.audioUrl || this.DEFAULT_AUDIO_URL;
        console.log('Playing audio from:', src); // Debug log
        
        // Wait for audio to be loaded before playing
        const playAudio = () => {
            this.audio.volume = Math.max(0, Math.min(1, this.volume / 100));
            this.audio.currentTime = this.currentTime || 0;
            
            this.audio.play().then(() => {
                console.log('Audio playing successfully at:', this.audio.currentTime);
            }).catch(error => {
                console.error('Error playing audio:', error);
                this.showToast('Error playing audio. Please try another song.', 'error');
            });
        };
        
        // Check if audio is already loaded
        if (this.audio.readyState >= 2) { // HAVE_CURRENT_DATA
            playAudio();
        } else {
            // Wait for audio to load
            this.audio.addEventListener('canplaythrough', playAudio, { once: true });
            this.audio.addEventListener('error', (e) => {
                console.error('Audio loading error:', e);
                this.showToast('Failed to load audio. Trying default source...', 'error');
            });
        }
        
        this.bindAudioEventsOnce();
        this.simulatePlayback();
    }

    pausePlayback() {
        try { this.audio.pause(); } catch {}
        clearInterval(this.playbackInterval);
    }

    bindAudioEventsOnce() {
        if (this._audioBound) return;
        this._audioBound = true;
        this.audio.addEventListener('timeupdate', () => {
            if (!this.currentSong) return;
            this.currentTime = Math.floor(this.audio.currentTime || 0);
            this.updateProgress();
        });
        this.audio.addEventListener('ended', () => {
            this.nextSong();
        });
    }

    simulatePlayback() {
        if (this.playbackInterval) {
            clearInterval(this.playbackInterval);
        }
        this.playbackInterval = setInterval(() => {
            if (this.isPlaying && this.audio) {
                this.currentTime = Math.floor(this.audio.currentTime || 0);
                this.updateProgress();
            }
        }, 1000);
    }

    nextSong() {
        const currentIndex = this.songs.findIndex(song => song.id === this.currentSong.id);
        const nextIndex = (currentIndex + 1) % this.songs.length;
        this.playSong(this.songs[nextIndex]);
    }

    previousSong() {
        if (this.currentTime > 3) {
            this.currentTime = 0;
            this.updateProgress();
            return;
        }
        
        const currentIndex = this.songs.findIndex(song => song.id === this.currentSong.id);
        const prevIndex = (currentIndex - 1 + this.songs.length) % this.songs.length;
        this.playSong(this.songs[prevIndex]);
    }

    playSong(song) {
        this.currentSong = song;
        this.currentTime = 0;
        this.isPlaying = true;
        this.updatePlayerInfo();
        this.updatePlayButton();
        this.showToast(`Now playing: ${song.title}`, 'success');
        
        // Reset audio for new song
        const src = song.audioUrl || this.DEFAULT_AUDIO_URL;
        console.log('Loading new song:', song.title, 'from:', src);
        this.audio.src = src;
        this.audio.load(); // Reload the audio element with new source
        
        // Wait for audio to load before starting playback
        this.audio.addEventListener('loadedmetadata', () => {
            console.log('Audio metadata loaded, duration:', this.audio.duration);
        }, { once: true });
        
        this.audio.addEventListener('canplay', () => {
            console.log('Audio can now start playing');
        }, { once: true });
        
        this.startPlayback();
    }

    updatePlayerInfo() {
        if (this.currentSong) {
            document.getElementById('playerCover').src = this.currentSong.coverUrl;
            document.getElementById('playerTitle').textContent = this.currentSong.title;
            document.getElementById('playerArtist').textContent = this.currentSong.artist;
            document.getElementById('totalTime').textContent = this.formatTime(this.currentSong.duration);
        }
    }

    updateProgress() {
        const progress = (this.currentTime / this.currentSong.duration) * 100;
        document.getElementById('progressBar').value = progress;
        document.getElementById('currentTime').textContent = this.formatTime(this.currentTime);
    }

    updatePlayButton() {
        const btn = document.getElementById('playPauseBtn');
        const icon = btn.querySelector('i');
        icon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
    }

    // Playlists CRUD and Views
    async createPlaylist() {
        const name = prompt('Name your new playlist');
        if (!name) return;
        
        try {
            const response = await fetch('http://localhost:4000/playlists', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('musicverse_token')}`
                },
                body: JSON.stringify({
                    name,
                    description: '',
                    songIds: []
                })
            });
            
            if (response.ok) {
                const newPlaylist = await response.json();
                this.playlists.unshift(newPlaylist);
                this.renderPlaylists();
                this.openPlaylist(newPlaylist._id);
                this.showToast('Playlist created', 'success');
            } else {
                this.showToast('Failed to create playlist', 'error');
            }
        } catch (error) {
            console.error('Create playlist error:', error);
            this.showToast('Failed to create playlist', 'error');
        }
    }

    openPlaylist(playlistId) {
        const pl = this.playlists.find(p => (p.id || p._id) === playlistId);
        if (!pl) return;
        const container = document.getElementById('viewContainer');
        container.innerHTML = this.renderPlaylistDetail(pl);
        this.bindPlaylistDetailInteractions(pl.id || pl._id);
        this.updateActiveNav();
    }

    renderPlaylistDetail(playlist) {
        const songsInPl = playlist.songs.map(id => this.songs.find(s => s.id === id)).filter(Boolean);
        return `
          <div class="view-content">
            <div class="page-header">
              <h1>${playlist.name}</h1>
              <p>${songsInPl.length} songs</p>
              <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.75rem;">
                <button class="btn btn-secondary" id="plAddSong"><i class="fas fa-plus"></i> Add Song</button>
                <button class="btn btn-secondary" id="plPlay"><i class="fas fa-play"></i> Play</button>
                <button class="btn btn-secondary" id="plTogglePriv">${playlist.isPublic ? 'Make Private' : 'Make Public'}</button>
                <button class="btn btn-danger" id="plDelete">Delete</button>
              </div>
            </div>
            <div class="section">
              <div class="song-list" id="plSongList">
                ${songsInPl.length ? songsInPl.map(s => `
                  <div class="song-list-item" data-song-id="${s.id}">
                    <img src="${s.coverUrl}" class="song-cover-small" alt="${s.title}">
                    <div class="song-details">
                      <div class="song-title">${s.title}</div>
                      <div class="song-artist">${s.artist}</div>
                    </div>
                    <div class="song-duration">${this.formatTime(s.duration)}</div>
                    <button class="btn-icon pl-remove" title="Remove"><i class="fas fa-trash"></i></button>
                  </div>
                `).join('') : '<div class="empty-state"><i class="fas fa-music"></i><p>No songs yet. Add some!</p></div>'}
              </div>
            </div>
          </div>
        `;
    }

    bindPlaylistDetailInteractions(playlistId) {
        const plIndex = this.playlists.findIndex(p => (p.id || p._id) === playlistId);
        if (plIndex === -1) return;
        const pl = this.playlists[plIndex];
        const list = document.getElementById('plSongList');
        if (list) {
            list.querySelectorAll('[data-song-id]').forEach(row => {
                row.addEventListener('click', (e) => {
                    if (e.target.closest('.pl-remove')) return; // handled separately
                    const sid = row.getAttribute('data-song-id');
                    const song = this.songs.find(s => s.id === sid);
                    if (song) this.playSong(song);
                });
            });
            list.querySelectorAll('.pl-remove').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const sid = e.currentTarget.closest('[data-song-id]').getAttribute('data-song-id');
                    const idx = pl.songs.indexOf(sid);
                    if (idx !== -1) pl.songs.splice(idx,1);
                    const res = await fetch(`http://localhost:4000/playlists/${pl._id || pl.id}`, {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${localStorage.getItem('musicverse_token')}`
                        },
                        body: JSON.stringify({ songs: pl.songs })
                    });
                    if (res.ok) {
                        const updated = await res.json();
                        const normalized = {
                            id: updated._id || updated.id,
                            _id: updated._id || updated.id,
                            name: updated.name,
                            description: updated.description || '',
                            coverUrl: updated.coverUrl || '',
                            isPublic: !!updated.isPublic,
                            songs: (updated.songs || []).map(s => (typeof s === 'string' ? s : (s._id || s.id))).filter(Boolean)
                        };
                        this.playlists[plIndex] = normalized;
                        document.getElementById('viewContainer').innerHTML = this.renderPlaylistDetail(normalized);
                        this.bindPlaylistDetailInteractions(normalized.id);
                        this.renderPlaylists();
                    } else {
                        this.showToast('Failed to update playlist', 'error');
                    }
                });
            });
        }
        const addBtn = document.getElementById('plAddSong');
        if (addBtn) addBtn.addEventListener('click', async () => {
            const pick = prompt('Add song by typing: Title - Artist');
            if (!pick) return;
            const match = this.songs.find(s => `${s.title} - ${s.artist}`.toLowerCase() === pick.toLowerCase());
            if (match && !pl.songs.includes(match.id)) {
                pl.songs.push(match.id);
                const res = await fetch(`http://localhost:4000/playlists/${pl._id || pl.id}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('musicverse_token')}`
                    },
                    body: JSON.stringify({ songs: pl.songs })
                });
                if (res.ok) {
                    const updated = await res.json();
                    const normalized = {
                        id: updated._id || updated.id,
                        _id: updated._id || updated.id,
                        name: updated.name,
                        description: updated.description || '',
                        coverUrl: updated.coverUrl || '',
                        isPublic: !!updated.isPublic,
                        songs: (updated.songs || []).map(s => (typeof s === 'string' ? s : (s._id || s.id))).filter(Boolean)
                    };
                    this.playlists[plIndex] = normalized;
                    document.getElementById('viewContainer').innerHTML = this.renderPlaylistDetail(normalized);
                    this.bindPlaylistDetailInteractions(normalized.id);
                    this.renderPlaylists();
                    this.showToast('Song added to playlist', 'success');
                } else {
                    this.showToast('Failed to update playlist', 'error');
                }
            } else {
                this.showToast('Song not found or already in playlist', 'error');
            }
        });
        const playBtn = document.getElementById('plPlay');
        if (playBtn) playBtn.addEventListener('click', () => {
            const first = this.songs.find(s => pl.songs.includes(s.id));
            if (first) this.playSong(first);
        });
        const privBtn = document.getElementById('plTogglePriv');
        if (privBtn) privBtn.addEventListener('click', () => {
            pl.isPublic = !pl.isPublic;
            this.playlists[plIndex] = pl;
            this.openPlaylist(pl.id);
            this.renderPlaylists();
            this.showToast(`Playlist is now ${pl.isPublic ? 'public' : 'private'}`, 'info');
        });
        const delBtn = document.getElementById('plDelete');
        if (delBtn) delBtn.addEventListener('click', () => {
            if (!confirm('Delete this playlist?')) return;
            this.playlists.splice(plIndex,1);
            this.renderPlaylists();
            this.currentView = 'library';
            this.renderView();
            this.updateActiveNav();
            this.showToast('Playlist deleted', 'success');
        });
    }

    seekTo(progress) {
        this.currentTime = (progress / 100) * this.currentSong.duration;
        this.updateProgress();
    }

    setVolume(volume) {
        this.volume = volume;
        try { this.audio.volume = Math.max(0, Math.min(1, this.volume / 100)); } catch {}
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Music Journal Methods
    showJournalModal() {
        document.getElementById('journalModal').style.display = 'flex';
        this.updateJournalSongInfo();
    }

    hideJournalModal() {
        document.getElementById('journalModal').style.display = 'none';
        this.clearJournalForm();
    }

    updateJournalSongInfo() {
        if (this.currentSong) {
            document.getElementById('journalSongCover').src = this.currentSong.coverUrl;
            document.getElementById('journalSongTitle').textContent = this.currentSong.title;
            document.getElementById('journalSongArtist').textContent = this.currentSong.artist;
        }
    }

    async saveJournalEntry() {
        const mood = document.querySelector('.mood-btn.active')?.dataset.mood || 'Happy';
        const entry = document.getElementById('journalEntry').value;
        const tags = document.getElementById('journalTags').value.split(',').map(tag => tag.trim()).filter(tag => tag);

        if (!entry.trim()) {
            this.showToast('Please write something in your journal entry', 'error');
            return;
        }

        try {
            const response = await fetch('http://localhost:4000/journal', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('musicverse_token')}`
                },
                body: JSON.stringify({
                    songId: this.currentSong?._id || null,
                    mood: mood,
                    entry: entry,
                    tags: tags
                })
            });
            
            if (response.ok) {
                const journalEntry = await response.json();
                this.journalEntries.unshift(journalEntry);
                this.hideJournalModal();
                this.showToast('Journal entry saved! 📝', 'success');
                
                if (this.currentView === 'journal') {
                    this.renderView();
                }
            } else {
                this.showToast('Failed to save journal entry', 'error');
            }
        } catch (error) {
            console.error('Save journal error:', error);
            this.showToast('Failed to save journal entry', 'error');
        }
    }

    clearJournalForm() {
        document.getElementById('journalEntry').value = '';
        document.getElementById('journalTags').value = '';
        document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('active'));
    }

    // Sleep Timer Methods
    showSleepTimerModal() {
        document.getElementById('sleepTimerModal').style.display = 'flex';
        this.ensureCustomTimerInputs();
        this.updateTimerDisplay();
    }

    hideSleepTimerModal() {
        document.getElementById('sleepTimerModal').style.display = 'none';
    }

    startSleepTimer() {
        const duration = parseInt((document.getElementById('customDuration')?.value || '').trim() || document.querySelector('.duration-btn.active')?.dataset.duration || '30');
        const fadeOut = parseInt((document.getElementById('customFade')?.value || '').trim() || document.querySelector('.fade-btn.active')?.dataset.fade || '30');
        
        this.sleepTimer = {
            isActive: true,
            duration: duration,
            fadeOutDuration: fadeOut,
            endTime: new Date(Date.now() + duration * 60 * 1000),
            interval: null
        };

        this.updateTimerControls();
        this.startTimerCountdown();
        this.showToast(`Sleep timer set for ${duration} minutes 😴`, 'success');
    }

    ensureCustomTimerInputs() {
        const modal = document.querySelector('#sleepTimerModal .timer-controls');
        if (!modal || document.getElementById('customDuration')) return;
        const custom = document.createElement('div');
        custom.className = 'form-group';
        custom.innerHTML = `
          <label>Custom</label>
          <div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;">
            <input id="customDuration" type="number" min="1" placeholder="Duration (min)" style="flex:1;min-width:140px;padding:.5rem;border-radius:.5rem;border:1px solid var(--border-color);background:rgba(255,255,255,.05);color:var(--text-primary);" />
            <input id="customFade" type="number" min="5" placeholder="Fade-out (sec)" style="flex:1;min-width:140px;padding:.5rem;border-radius:.5rem;border:1px solid var(--border-color);background:rgba(255,255,255,.05);color:var(--text-primary);" />
          </div>
        `;
        modal.appendChild(custom);
    }

    stopSleepTimer() {
        this.sleepTimer.isActive = false;
        clearInterval(this.sleepTimer.interval);
        this.updateTimerControls();
        this.showToast('Sleep timer stopped', 'info');
    }

    startTimerCountdown() {
        this.sleepTimer.interval = setInterval(() => {
            if (!this.sleepTimer.isActive) {
                clearInterval(this.sleepTimer.interval);
                return;
            }

            const now = new Date().getTime();
            const end = this.sleepTimer.endTime.getTime();
            const timeRemaining = end - now;

            if (timeRemaining <= 0) {
                this.stopSleepTimer();
                this.isPlaying = false;
                this.updatePlayButton();
                this.showToast('Sleep timer ended. Good night! 🌙', 'info');
                return;
            }

            // Start fading out during the last fadeOutDuration seconds
            if (timeRemaining <= this.sleepTimer.fadeOutDuration * 1000) {
                const fadeProgress = timeRemaining / (this.sleepTimer.fadeOutDuration * 1000);
                const newVolume = Math.floor(this.volume * fadeProgress);
                this.setVolume(Math.max(0, newVolume));
            }

            this.updateTimerDisplay();
        }, 100);
    }

    updateTimerDisplay() {
        if (this.sleepTimer.isActive && this.sleepTimer.endTime) {
            const now = new Date().getTime();
            const end = this.sleepTimer.endTime.getTime();
            const timeRemaining = Math.max(0, end - now);
            
            const minutes = Math.floor(timeRemaining / 60000);
            const seconds = Math.floor((timeRemaining % 60000) / 1000);
            
            document.getElementById('timerDisplay').textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        } else {
            document.getElementById('timerDisplay').textContent = '00:00';
        }
    }

    updateTimerControls() {
        const startBtn = document.getElementById('startTimer');
        const stopBtn = document.getElementById('stopTimer');
        
        if (this.sleepTimer.isActive) {
            startBtn.style.display = 'none';
            stopBtn.style.display = 'inline-flex';
            document.getElementById('timerStatus').innerHTML = '<i class="fas fa-moon"></i><span>Sleep timer active</span>';
        } else {
            startBtn.style.display = 'inline-flex';
            stopBtn.style.display = 'none';
            document.getElementById('timerStatus').innerHTML = '<i class="fas fa-moon"></i><span>Sleep timer ready</span>';
        }
    }

    // Lyrics Methods
    showLyrics() {
        if (!this.currentSong) {
            this.showToast('No song is currently playing', 'error');
            return;
        }

        document.getElementById('lyricsModal').style.display = 'flex';
        this.updateLyricsContent();
    }

    hideLyricsModal() {
        document.getElementById('lyricsModal').style.display = 'none';
    }

    updateLyricsContent() {
        if (this.currentSong) {
            document.getElementById('lyricsSongCover').src = this.currentSong.coverUrl;
            document.getElementById('lyricsSongTitle').textContent = this.currentSong.title;
            document.getElementById('lyricsSongArtist').textContent = this.currentSong.artist;
            
            const lyricsContainer = document.getElementById('lyricsText');
            if (this.currentSong.lyrics) {
                lyricsContainer.innerHTML = this.currentSong.lyrics.map(lyric => 
                    `<div class="lyric-line ${lyric.isHighlighted ? 'highlighted' : ''}" 
                         data-lyric-id="${lyric.id}" 
                         data-timestamp="${lyric.timestamp}">
                        ${lyric.text}
                        <button class="highlight-btn" onclick="app.toggleLyricHighlight('${lyric.id}')">
                            <i class="fas fa-heart"></i>
                        </button>
                    </div>`
                ).join('');
            } else {
                lyricsContainer.innerHTML = '<p class="no-lyrics">Lyrics not available for this song.</p>';
            }
        }
    }

    toggleLyricHighlight(lyricId) {
        if (!this.currentSong?.lyrics) return;

        const lyric = this.currentSong.lyrics.find(l => l.id === lyricId);
        if (lyric) {
            lyric.isHighlighted = !lyric.isHighlighted;
            
            if (lyric.isHighlighted) {
                this.favoriteLyrics.add(lyricId);
                this.showToast('Lyric highlighted! ✨', 'success');
            } else {
                this.favoriteLyrics.delete(lyricId);
                this.showToast('Highlight removed', 'info');
            }
            
            localStorage.setItem('harmonia_favorite_lyrics', JSON.stringify([...this.favoriteLyrics]));
            this.updateLyricsContent();
        }
    }

    // View Rendering Methods
    renderHomeView() {
        return `
            <div class="view-content">
                <div class="page-header">
                    <h1>Good ${this.getTimeOfDay()}, ${this.currentUser?.name || 'User'}!</h1>
                    <p>Discover your next favorite song</p>
                </div>
                
                <div class="section">
                    <h2>Recently Played</h2>
                    <div class="song-grid">
                        ${this.songs.slice(0, 6).map(song => this.renderSongCard(song)).join('')}
                    </div>
                </div>
                
                <div class="section">
                    <h2>Your Playlists</h2>
                    <div class="playlist-grid" id="homePlaylists">
                        ${this.playlists.slice(0, 4).map(playlist => this.renderPlaylistCard(playlist)).join('')}
                    </div>
                    <div style="margin-top: 1rem;">
                        <button class="btn btn-secondary" id="createPlaylistFromHome"><i class="fas fa-plus"></i> Create Playlist</button>
                    </div>
                </div>
                
                <div class="section">
                    <h2>Recommended for You</h2>
                    <div class="song-grid">
                        ${this.songs.slice(2, 8).map(song => this.renderSongCard(song)).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    bindHomeInteractions() {
        document.querySelectorAll('.playlist-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const pid = e.currentTarget.getAttribute('data-playlist-id');
                if (pid) this.openPlaylist(pid);
            });
        });
        const btn = document.getElementById('createPlaylistFromHome');
        if (btn) btn.addEventListener('click', () => this.createPlaylist());
    }

    renderSearchView() {
        const q = this.searchQuery.toLowerCase();
        const filteredSongs = q ? this.songs.filter(s => `${s.title} ${s.artist}`.toLowerCase().includes(q)) : this.songs;
        const filteredAlbums = q ? this.albums.filter(a => `${a.title} ${a.artist}`.toLowerCase().includes(q)) : this.albums;
        return `
            <div class="view-content">
                <div class="page-header">
                    <h1>Search</h1>
                    <p>Find your favorite songs, artists, and albums</p>
                </div>
                
                <div class="search-filters">
                    <button class="filter-btn active" data-filter="all">All</button>
                    <button class="filter-btn" data-filter="songs">Songs</button>
                    <button class="filter-btn" data-filter="artists">Artists</button>
                    <button class="filter-btn" data-filter="albums">Albums</button>
                </div>
                
                <div class="search-results">
                    <div class="section" id="srSongs">
                        <h2>Songs</h2>
                        <div class="song-list">
                            ${filteredSongs.map(song => this.renderSongListItem(song)).join('')}
                        </div>
                    </div>
                    <div class="section" id="srAlbums">
                        <h2>Albums</h2>
                        <div class="playlist-grid">
                            ${filteredAlbums.map(a => `
                                <div class=\"playlist-card\" data-album-id=\"${a.id}\">
                                  <img src=\"${a.coverUrl}\" alt=\"${a.title}\" class=\"playlist-cover\">
                                  <div class=\"playlist-info\">
                                    <h3>${a.title}</h3>
                                    <p>${a.artist}</p>
                                  </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindSearchInteractions() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                const f = e.currentTarget.dataset.filter;
                document.getElementById('srSongs').style.display = (f === 'all' || f === 'songs') ? '' : 'none';
                document.getElementById('srAlbums').style.display = (f === 'all' || f === 'albums') ? '' : 'none';
            });
        });
        document.querySelectorAll('#srAlbums .playlist-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const aid = e.currentTarget.getAttribute('data-album-id');
                const album = this.albums.find(a => a.id === aid);
                if (album) {
                    const firstSong = this.songs.find(s => album.songs.includes(s.id));
                    if (firstSong) this.playSong(firstSong);
                }
            });
        });
    }

    renderLibraryView() {
        return `
            <div class="view-content">
                <div class="page-header">
                    <h1>Your Library</h1>
                    <p>Your personal music collection</p>
                </div>
                
                <div class="library-tabs">
                    <button class="tab-btn active" data-tab="playlists">Playlists</button>
                    <button class="tab-btn" data-tab="songs">Songs</button>
                    <button class="tab-btn" data-tab="albums">Albums</button>
                </div>
                
                <div class="library-content">
                    <div class="section" id="libPlaylists">
                        <div style="display:flex;align-items:center;justify-content:space-between;">
                          <h2>Your Playlists</h2>
                          <button class="btn btn-secondary" id="createPlaylistFromLibrary"><i class="fas fa-plus"></i> New Playlist</button>
                        </div>
                        <div class="playlist-grid">
                            ${this.playlists.map(playlist => this.renderPlaylistCard(playlist)).join('')}
                        </div>
                    </div>
                    <div class="section hidden" id="libSongs">
                        <h2>All Songs</h2>
                        <div class="song-list">
                            ${this.songs.map(song => this.renderSongListItem(song)).join('')}
                        </div>
                    </div>
                    <div class="section hidden" id="libAlbums">
                        <h2>Albums</h2>
                        <div class="playlist-grid">
                            ${this.albums.map(a => `
                                <div class="playlist-card" data-album-id="${a.id}">
                                  <img src="${a.coverUrl}" alt="${a.title}" class="playlist-cover">
                                  <div class="playlist-info">
                                    <h3>${a.title}</h3>
                                    <p>${a.artist}</p>
                                  </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindLibraryInteractions() {
        // Tabs
        document.querySelectorAll('.library-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.library-tabs .tab-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                const tab = e.currentTarget.dataset.tab;
                document.getElementById('libPlaylists').classList.toggle('hidden', tab !== 'playlists');
                document.getElementById('libSongs').classList.toggle('hidden', tab !== 'songs');
                document.getElementById('libAlbums').classList.toggle('hidden', tab !== 'albums');
            });
        });
        // Create playlist
        const cp = document.getElementById('createPlaylistFromLibrary');
        if (cp) cp.addEventListener('click', () => this.createPlaylist());
        // Open playlist from cards
        document.querySelectorAll('#libPlaylists .playlist-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const pid = e.currentTarget.getAttribute('data-playlist-id');
                if (pid) this.openPlaylist(pid);
            });
        });
    }

    renderJournalView() {
        return `
            <div class="view-content">
                <div class="page-header">
                    <h1>Music Journal</h1>
                    <p>Your personal music memories and thoughts</p>
                    <button class="btn btn-primary" onclick="app.showJournalModal()">
                        <i class="fas fa-plus"></i> New Entry
                    </button>
                </div>
                
                <div class="journal-entries">
                    ${this.journalEntries.length > 0 ? 
                        this.journalEntries.map(entry => this.renderJournalEntry(entry)).join('') :
                        '<div class="empty-state"><i class="fas fa-book-open"></i><p>No journal entries yet. Start writing about your music!</p></div>'
                    }
                </div>
            </div>
        `;
    }

    bindJournalInteractions() {
        // Add a song picker to the journal modal
        const body = document.querySelector('#journalModal .modal-body .journal-form');
        if (body && !document.getElementById('journalSongPicker')) {
            const wrapper = document.createElement('div');
            wrapper.className = 'form-group';
            wrapper.innerHTML = `
              <label>Select Song</label>
              <input id="journalSongPicker" list="journalSongList" placeholder="Search song by title or artist" />
              <datalist id="journalSongList">
                ${this.songs.map(s => `<option value="${s.title} - ${s.artist}" data-id="${s.id}"></option>`).join('')}
              </datalist>
            `;
            body.insertBefore(wrapper, body.children[1]);
            const picker = wrapper.querySelector('#journalSongPicker');
            picker.addEventListener('change', () => {
                const val = picker.value;
                const match = this.songs.find(s => `${s.title} - ${s.artist}`.toLowerCase() === val.toLowerCase());
                if (match) {
                    this.currentSong = match;
                    this.updateJournalSongInfo();
                }
            });
        }
    }

    renderSettingsView() {
        return `
            <div class="view-content">
                <div class="page-header">
                    <h1>Settings</h1>
                    <p>Customize your MusicVerse experience</p>
                </div>
                
                <div class="settings-sections">
                    <div class="settings-section">
                        <h3>Privacy & Data</h3>
                        <div class="setting-item">
                            <label>Private Session</label>
                            <label class="switch">
                                <input type="checkbox" checked>
                                <span class="slider"></span>
                            </label>
                        </div>
                        <div class="setting-item">
                            <label>Data Collection</label>
                            <label class="switch">
                                <input type="checkbox">
                                <span class="slider"></span>
                            </label>
                        </div>
                    </div>
                    
                    <div class="settings-section">
                        <h3>Playback</h3>
                        <div class="setting-item">
                            <label>Auto-play</label>
                            <label class="switch">
                                <input type="checkbox" checked>
                                <span class="slider"></span>
                            </label>
                        </div>
                        <div class="setting-item">
                            <label>Crossfade</label>
                            <label class="switch">
                                <input type="checkbox">
                                <span class="slider"></span>
                            </label>
                        </div>
                    </div>
                    
                    <div class="settings-section">
                        <h3>Appearance</h3>
                        <div class="setting-item">
                            <label>Theme</label>
                            <div>
                                <button class="btn btn-secondary" id="themeToggle">Toggle Dark/Light</button>
                            </div>
                        </div>
                    </div>

                    <div class="settings-section">
                        <h3>Account</h3>
                        <div class="setting-item">
                            <button class="btn btn-secondary">Change Password</button>
                        </div>
                        <div class="setting-item">
                            <button class="btn btn-danger">Delete Account</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindSettingsInteractions() {
        const toggle = document.getElementById('themeToggle');
        if (toggle) toggle.addEventListener('click', () => this.toggleTheme());
    }

    toggleTheme() {
        const isLight = document.body.classList.toggle('theme-light');
        localStorage.setItem('musicverse_theme', isLight ? 'light' : 'dark');
    }

    // Helper Methods
    renderSongCard(song) {
        return `
            <div class="song-card" onclick="app.playSong(${JSON.stringify(song).replace(/"/g, '&quot;')})">
                <img src="${song.coverUrl}" alt="${song.title}" class="song-cover">
                <div class="song-info">
                    <h3>${song.title}</h3>
                    <p>${song.artist}</p>
                </div>
                <button class="play-btn">
                    <i class="fas fa-play"></i>
                </button>
            </div>
        `;
    }

    renderPlaylistCard(playlist) {
        return `
            <div class="playlist-card" data-playlist-id="${playlist.id}">
                <img src="${playlist.coverUrl}" alt="${playlist.name}" class="playlist-cover">
                <div class="playlist-info">
                    <h3>${playlist.name}</h3>
                    <p>${playlist.songs.length} songs</p>
                </div>
            </div>
        `;
    }

    renderSongListItem(song) {
        return `
            <div class="song-list-item" onclick="app.playSong(${JSON.stringify(song).replace(/"/g, '&quot;')})">
                <img src="${song.coverUrl}" alt="${song.title}" class="song-cover-small">
                <div class="song-details">
                    <div class="song-title">${song.title}</div>
                    <div class="song-artist">${song.artist}</div>
                </div>
                <div class="song-duration">${this.formatTime(song.duration)}</div>
                <button class="btn-icon">
                    <i class="fas fa-ellipsis-h"></i>
                </button>
            </div>
        `;
    }

    renderJournalEntry(entry) {
        const song = this.songs.find(s => s.id === entry.songId);
        return `
            <div class="journal-entry">
                <div class="entry-header">
                    <div class="entry-mood">
                        <span class="mood-emoji">${this.getMoodEmoji(entry.mood)}</span>
                        <span class="mood-text">${entry.mood}</span>
                    </div>
                    <div class="entry-date">${entry.createdAt ? new Date(entry.createdAt).toLocaleString() : (entry.date ? new Date(entry.date).toLocaleString() : '')}</div>
                </div>
                ${song ? `
                    <div class="entry-song">
                        <img src="${song.coverUrl}" alt="${song.title}" class="song-cover-tiny">
                        <div class="song-info">
                            <div class="song-title">${song.title}</div>
                            <div class="song-artist">${song.artist}</div>
                        </div>
                    </div>
                ` : ''}
                <div class="entry-content">${entry.entry}</div>
                ${entry.tags.length > 0 ? `
                    <div class="entry-tags">
                        ${entry.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderPlaylists() {
        const container = document.getElementById('playlistsList');
        if (!container) return;
        container.innerHTML = this.playlists.map(playlist => 
            `<div class="playlist-item" data-playlist-id="${playlist.id}">
                <img src="${playlist.coverUrl}" alt="${playlist.name}" class="playlist-cover">
                <span class="playlist-name">${playlist.name}</span>
            </div>`
        ).join('');
        container.querySelectorAll('.playlist-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const pid = e.currentTarget.getAttribute('data-playlist-id');
                if (pid) this.openPlaylist(pid);
            });
        });
    }

    getMoodEmoji(mood) {
        const emojis = {
            'Happy': '😊',
            'Sad': '😢',
            'Energetic': '⚡',
            'Peaceful': '😌',
            'Nostalgic': '🌅',
            'Romantic': '💕'
        };
        return emojis[mood] || '😊';
    }

    getTimeOfDay() {
        const hour = new Date().getHours();
        if (hour < 12) return 'morning';
        if (hour < 17) return 'afternoon';
        return 'evening';
    }

    toggleLike() {
        const btn = document.querySelector('.like-btn i');
        if (btn.classList.contains('far')) {
            btn.classList.remove('far');
            btn.classList.add('fas');
            this.showToast('Added to favorites! ❤️', 'success');
        } else {
            btn.classList.remove('fas');
            btn.classList.add('far');
            this.showToast('Removed from favorites', 'info');
        }
    }

    togglePasswordVisibility(e) {
        const input = e.target.parentElement.querySelector('input');
        const icon = e.target;
        
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }

    switchTab(e) {
        const tab = e.target.dataset.tab;
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        e.target.classList.add('active');
        document.getElementById(tab + 'Tab').classList.add('active');
    }

    toggleMobileMenu() {
        // Mobile menu toggle functionality
        this.showToast('Mobile menu toggled', 'info');
    }

    handleSearch(query) {
        this.searchQuery = (query || '').trim();
        this.currentView = 'search';
        this.updateActiveNav();
        this.renderView();
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <span>${message}</span>
                <button class="toast-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }

    loadUserData() {
        // Load user-specific data
        if (this.currentUser) {
            document.querySelector('.user-name').textContent = this.currentUser.name;
            document.querySelector('.user-avatar').textContent = this.currentUser.name.charAt(0).toUpperCase();
        }
    }

    viewPlaylist(playlistId) {
        // Navigate to playlist view
        this.showToast('Playlist view coming soon!', 'info');
    }
}

// Initialize the application
const app = new HarmoniaApp();

// Setup additional event listeners after DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Duration buttons
    document.querySelectorAll('.duration-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
        });
    });

    // Fade buttons
    document.querySelectorAll('.fade-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.fade-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
        });
    });

    // Mood buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
        });
    });
});
