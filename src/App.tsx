import React, { useState, useMemo } from 'react';
import { Search, Heart, Plus, Music, Youtube, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

interface Song {
  id: string;
  title: string;
  youtubeId: string;
  liked: boolean;
}

const INITIAL_SONGS: Song[] = [
  {
    id: '1',
    title: 'Bhole Nath Song',
    youtubeId: '2Vv-BfVoq4g',
    liked: false,
  },
  {
    id: '2',
    title: 'Motivational Song',
    youtubeId: 'tgbNymZ7vqY',
    liked: false,
  },
];

export default function App() {
  const [songs, setSongs] = useState<Song[]>(INITIAL_SONGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [newSongTitle, setNewSongTitle] = useState('');
  const [newSongUrl, setNewSongUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const filteredSongs = useMemo(() => {
    return songs.filter((song) =>
      song.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [songs, searchQuery]);

  const toggleLike = (id: string) => {
    setSongs((prev) =>
      prev.map((song) =>
        song.id === id ? { ...song, liked: !song.liked } : song
      )
    );
  };

  const deleteSong = (id: string) => {
    setSongs((prev) => prev.filter((song) => song.id !== id));
  };

  const extractYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const youtubeId = extractYoutubeId(newSongUrl);
    
    if (!newSongTitle || !youtubeId) {
      alert('Please provide a valid title and YouTube URL');
      return;
    }

    const newSong: Song = {
      id: Math.random().toString(36).substr(2, 9),
      title: newSongTitle,
      youtubeId,
      liked: false,
    };

    setSongs((prev) => [...prev, newSong]);
    setNewSongTitle('');
    setNewSongUrl('');
    setIsUploading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-red-500/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-red-600 shadow-lg shadow-red-900/20 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music className="w-8 h-8" />
          <h1 className="text-2xl font-bold tracking-tight">Rahul Music</h1>
        </div>
        <button 
          onClick={() => setIsUploading(true)}
          className="bg-white/20 hover:bg-white/30 transition-colors p-2 rounded-full"
          title="Upload Song"
        >
          <Plus className="w-6 h-6" />
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Search Section */}
        <section className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-red-500 transition-colors">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="Search your favorite songs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900/50 border border-zinc-800 focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-2xl py-4 pl-12 pr-4 outline-none transition-all placeholder:text-zinc-600"
          />
        </section>

        {/* Song List */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredSongs.map((song) => (
              <motion.div
                key={song.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-zinc-900/40 border border-zinc-800 rounded-3xl overflow-hidden hover:border-zinc-700 transition-colors group"
              >
                <div className="aspect-video relative">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${song.youtubeId}`}
                    title={song.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div className="p-5 flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-lg leading-tight">{song.title}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                      <Youtube className="w-3 h-3" />
                      <span>YouTube Music</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleLike(song.id)}
                      className={cn(
                        "p-2.5 rounded-full transition-all active:scale-90",
                        song.liked 
                          ? "bg-red-500/10 text-red-500" 
                          : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                      )}
                    >
                      <Heart className={cn("w-5 h-5", song.liked && "fill-current")} />
                    </button>
                    <button
                      onClick={() => deleteSong(song.id)}
                      className="p-2.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all active:scale-90"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {filteredSongs.length === 0 && (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="inline-flex p-4 rounded-full bg-zinc-900 text-zinc-600">
                <Music className="w-12 h-12" />
              </div>
              <p className="text-zinc-500 text-lg">No songs found matching your search.</p>
            </div>
          )}
        </section>

        {/* Upload Modal Overlay */}
        <AnimatePresence>
          {isUploading && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsUploading(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-[2rem] p-8 shadow-2xl"
              >
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <div className="p-2 bg-red-600 rounded-xl">
                    <Plus className="w-5 h-5" />
                  </div>
                  Upload Your Song
                </h2>
                <form onSubmit={handleUpload} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400 ml-1">Song Title</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. My Favorite Track"
                      value={newSongTitle}
                      onChange={(e) => setNewSongTitle(e.target.value)}
                      className="w-full bg-zinc-800 border border-zinc-700 focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-xl py-3 px-4 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400 ml-1">YouTube Video Link</label>
                    <input
                      required
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={newSongUrl}
                      onChange={(e) => setNewSongUrl(e.target.value)}
                      className="w-full bg-zinc-800 border border-zinc-700 focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-xl py-3 px-4 outline-none transition-all"
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsUploading(false)}
                      className="flex-1 px-6 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 font-medium transition-colors shadow-lg shadow-red-900/20"
                    >
                      Upload
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 mt-20 py-10 text-center text-zinc-600 text-sm">
        <p>© 2026 Rahul Music. Built with ❤️ for music lovers.</p>
      </footer>
    </div>
  );
}
