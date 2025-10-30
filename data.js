// Mock Data for Harmonia Music Application
const mockSongs = [
  {
    id: '1',
    title: 'Midnight Dreams',
    artist: 'Luna Eclipse',
    album: 'Nocturnal Vibes',
    duration: 245,
    coverUrl: 'https://images.unsplash.com/photo-1674474117688-0aa40d5fd11b?w=400',
    genre: 'Electronic',
    releaseYear: 2024,
    plays: 1234567,
    isLiked: false,
    lyrics: [
      { id: 'l1', timestamp: 0, text: 'In the silence of the night', isHighlighted: false },
      { id: 'l2', timestamp: 5, text: 'I find my peace, I find my light', isHighlighted: false },
      { id: 'l3', timestamp: 10, text: 'Dreams are flowing like a stream', isHighlighted: false },
      { id: 'l4', timestamp: 15, text: 'Nothing is quite what it seems', isHighlighted: true },
      { id: 'l5', timestamp: 20, text: 'Lost in midnight dreams', isHighlighted: false }
    ]
  },
  {
    id: '2',
    title: 'Neon Lights',
    artist: 'Cyber Pulse',
    album: 'Digital Hearts',
    duration: 198,
    coverUrl: 'https://images.unsplash.com/photo-1747494750675-d1aecb8672b3?w=400',
    genre: 'Synthwave',
    releaseYear: 2024,
    plays: 987654
  },
  {
    id: '3',
    title: 'Retro Memories',
    artist: 'Vinyl Dreams',
    album: 'Analog Soul',
    duration: 267,
    coverUrl: 'https://images.unsplash.com/photo-1610657652992-85c887cb62fe?w=400',
    genre: 'Jazz',
    releaseYear: 2023,
    plays: 654321
  },
  {
    id: '4',
    title: 'Studio Session',
    artist: 'Beat Makers',
    album: 'Raw Sounds',
    duration: 312,
    coverUrl: 'https://images.unsplash.com/photo-1680466457036-30e400aeabab?w=400',
    genre: 'Hip Hop',
    releaseYear: 2024,
    plays: 2345678
  },
  {
    id: '5',
    title: 'Ocean Waves',
    artist: 'Luna Eclipse',
    album: 'Natural Sounds',
    duration: 289,
    coverUrl: 'https://images.unsplash.com/photo-1674474117688-0aa40d5fd11b?w=400',
    genre: 'Ambient',
    releaseYear: 2024,
    plays: 543210
  },
  {
    id: '6',
    title: 'Electric Soul',
    artist: 'Cyber Pulse',
    album: 'Digital Hearts',
    duration: 234,
    coverUrl: 'https://images.unsplash.com/photo-1747494750675-d1aecb8672b3?w=400',
    genre: 'Electronic',
    releaseYear: 2024,
    plays: 876543
  }
];

const mockAlbums = [
  {
    id: 'a1',
    title: 'Nocturnal Vibes',
    artist: 'Luna Eclipse',
    coverUrl: 'https://images.unsplash.com/photo-1674474117688-0aa40d5fd11b?w=400',
    releaseYear: 2024,
    genre: 'Electronic',
    songs: ['1', '5'],
    duration: 534,
    plays: 1777777
  },
  {
    id: 'a2',
    title: 'Digital Hearts',
    artist: 'Cyber Pulse',
    coverUrl: 'https://images.unsplash.com/photo-1747494750675-d1aecb8672b3?w=400',
    releaseYear: 2024,
    genre: 'Synthwave',
    songs: ['2', '6'],
    duration: 432,
    plays: 1262862
  },
  {
    id: 'a3',
    title: 'Analog Soul',
    artist: 'Vinyl Dreams',
    coverUrl: 'https://images.unsplash.com/photo-1610657652992-85c887cb62fe?w=400',
    releaseYear: 2023,
    genre: 'Jazz',
    songs: ['3'],
    duration: 267,
    plays: 1086430
  }
];

const mockPlaylists = [
  {
    id: 'p1',
    name: 'Chill Vibes',
    description: 'Perfect for relaxation and study',
    coverUrl: 'https://images.unsplash.com/photo-1674474117688-0aa40d5fd11b?w=400',
    songs: ['1', '3', '5'],
    isPublic: true,
    createdAt: '2024-01-15'
  },
  {
    id: 'p2',
    name: 'Workout Energy',
    description: 'High energy tracks for your workout',
    coverUrl: 'https://images.unsplash.com/photo-1747494750675-d1aecb8672b3?w=400',
    songs: ['2', '4', '6'],
    isPublic: true,
    createdAt: '2024-02-20'
  },
  {
    id: 'p3',
    name: 'Late Night Sessions',
    description: 'For those midnight thoughts',
    coverUrl: 'https://images.unsplash.com/photo-1610657652992-85c887cb62fe?w=400',
    songs: ['1', '2'],
    isPublic: false,
    createdAt: '2024-03-10'
  }
];

const mockJournalEntries = [
  {
    id: 'j1',
    songId: '1',
    date: '2024-10-10',
    mood: 'Peaceful',
    entry: 'This song reminds me of late night drives with friends. The melody is so calming and helps me unwind after a long day.',
    tags: ['relaxing', 'memories', 'nighttime']
  },
  {
    id: 'j2',
    songId: '2',
    date: '2024-10-11',
    mood: 'Energetic',
    entry: 'Perfect workout companion! The beat keeps me motivated through my entire gym session.',
    tags: ['workout', 'energy', 'motivation']
  }
];

const mockUser = {
  id: 'user1',
  name: 'Alex Morgan',
  email: 'alex@example.com',
  role: 'user',
  preferences: {
    theme: 'dark',
    autoplay: true,
    quality: 'high',
    privateSession: false,
    explicitContent: true
  }
};

// (Optional) CommonJS export support for testing environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { mockSongs, mockAlbums, mockPlaylists, mockJournalEntries, mockUser };
}


