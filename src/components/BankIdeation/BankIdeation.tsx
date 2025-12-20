// BankIdeation.tsx
import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, TrendingUp, Lightbulb, 
  MessageSquare, Target, Flame 
} from 'lucide-react';
import IdeaCard from './IdeaCard';
import { supabase } from '../../supabaseClient';

const BankIdeation: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');

  const [ideas, setIdeas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showPlannerModal, setShowPlannerModal] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<any>(null);
  const [plannedDate, setPlannedDate] = useState('');
  const [plannedTime, setPlannedTime] = useState('09:00');

  // ============================
  // FETCH IDEAS
  // ============================
    const fetchIdeas = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('ideas')
      .select(`
        id, title, description, category, platform, image, tags, sector,
        views, likes, comments, shares,
        latest_engagement, viral_score, forecast_viral_score
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching ideas:", error);
    } else {
      const { data: { user } } = await supabase.auth.getUser();
      let savedIds: number[] = [];

      if (user) {
        const { data: savedData } = await supabase
          .from('user_saved_ideas')
          .select('idea_id')
          .eq('user_id', user.id);

        savedIds = savedData?.map((s: any) => s.idea_id) || [];
      }

      setIdeas(
        data.map((idea) => ({
          ...idea,
          saved: savedIds.includes(idea.id),
          forecastViralScore: idea.forecast_viral_score ?? 0
        }))
      );
    }

    setLoading(false);
  };


  // ============================
  // UPDATE VIRAL SCORE (SAFE JSON PARSE)
  // ============================
  const updateViralScores = async () => {
    try {
      const response = await fetch('/api/compute-viral-score', { method: 'POST' });

      // Jika body kosong → langsung keluar
      const raw = await response.text();
      if (!raw || raw.trim() === "") {
        console.warn("compute-viral-score returned empty body");
        return;
      }

      // Parse JSON aman
      let result = null;
      try {
        result = JSON.parse(raw);
      } catch (err) {
        console.warn("Response is not valid JSON:", raw);
        return;
      }

      if (!Array.isArray(result)) return;

      // Update nilai viral score + forecast
      setIdeas((prevIdeas) =>
        prevIdeas.map((idea) => {
          const updated = result.find((r: any) => r.id === idea.id);
          return updated
            ? {
                ...idea,
                viral_score: updated.viral_score,
                forecastViralScore: updated.forecast_viral_score
              }
            : idea;
        })
      );
    } catch (error) {
      console.error('Error updating viral scores:', error);
    }
  };

  // ============================
  // ON PAGE LOAD
  // ============================
  useEffect(() => {
    const loadData = async () => {
      await fetchIdeas();
      await updateViralScores();
    };
    loadData();
  }, []);

  // ============================
  // FILTER & SORT
  // ============================
  const filteredIdeas = ideas
    .filter((idea) => {
      const matchesSearch =
        idea.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        idea.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        idea.tags?.some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = selectedCategory === 'all' || idea.category === selectedCategory;
      const matchesSector = selectedSector === 'all' || idea.sector === selectedSector;

      return matchesSearch && matchesCategory && matchesSector;
    })
    .sort((a, b) => {
      if (selectedCategory === 'all') {
        return (b.viral_score || 0) - (a.viral_score || 0);
      }
      return 0;
    });

  const savedIdeas = filteredIdeas.filter((idea) => idea.saved);
  const normalIdeas = filteredIdeas.filter((idea) => !idea.saved);

  // ============================
  // PLANNER FUNCTIONS
  // ============================
  const onAddToPlanner = (idea: any) => {
    setSelectedIdea(idea);
    setPlannedDate(new Date().toISOString().slice(0, 10));
    setPlannedTime('09:00');
    setShowPlannerModal(true);
  };

  const addToPlanner = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Silakan login terlebih dahulu.");

    const isoDate = `${plannedDate}T${plannedTime}:00`;

    const { error } = await supabase.from('content_schedule').insert({
      user_id: user.id,
      title: selectedIdea.title,
      platform: selectedIdea.platform,
      type: selectedIdea.category,
      date: isoDate,
      time: plannedTime,
      description: selectedIdea.description,
      status: 'draft',
    });

    if (error) {
      console.error(error);
      alert('Gagal menambahkan ke planner.');
    } else {
      alert('Ide berhasil ditambahkan ke Content Planner!');
      setShowPlannerModal(false);
    }
  };

  // ============================
  // SAVE IDEA
  // ============================
  const onSaveIdea = async (idea: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Silakan login terlebih dahulu.");

    if (idea.saved) {
      await supabase
        .from('user_saved_ideas')
        .delete()
        .eq('user_id', user.id)
        .eq('idea_id', idea.id);

      setIdeas((prev) =>
        prev.map((i) => (i.id === idea.id ? { ...i, saved: false } : i))
      );
    } else {
      await supabase
        .from('user_saved_ideas')
        .insert({ user_id: user.id, idea_id: idea.id });

      setIdeas((prev) =>
        prev.map((i) => (i.id === idea.id ? { ...i, saved: true } : i))
      );
    }
  };

  const categories = [
    { key: 'all', label: 'All Categories', icon: <TrendingUp className="h-4 w-4" /> },
    { key: 'Ide Content', label: 'Ide Content', icon: <Lightbulb className="h-4 w-4" /> },
    { key: 'Inspirasi Caption', label: 'Inspirasi Caption', icon: <MessageSquare className="h-4 w-4" /> },
    { key: 'Strategi Marketing', label: 'Strategi Marketing', icon: <Target className="h-4 w-4" /> },
    { key: 'Trending Topic', label: 'Trending Topic', icon: <Flame className="h-4 w-4" /> },
  ];

  const sectors = ['all', 'Kuliner', 'Fashion', 'Jasa', 'Teknologi', 'Kesehatan', 'Edukasi'];

  // ============================
  // RENDER
  // ============================
  return (
    <div className="p-6 md:p-10 space-y-10 bg-gradient-to-b from-gray-50 to-white min-h-screen">

      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 flex items-center gap-3">
          <TrendingUp className="h-10 w-10 text-purple-600" />
          Bank Ideation UMKM
        </h1>
        <p className="text-gray-500 text-lg mt-1">
          Temukan ide konten terbaik dari database Brandora.
        </p>
      </div>

      {/* SEARCH */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Cari ide konten..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 shadow-sm bg-white/70 focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="relative">
          <Filter className="absolute left-3 top-3 text-gray-400" />
          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="pl-10 pr-8 py-3 rounded-xl border border-gray-300 bg-white/70 focus:ring-2 focus:ring-purple-500"
          >
            {sectors.map((sector) => (
              <option key={sector} value={sector}>
                {sector === 'all' ? 'Semua Sektor' : sector}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* CATEGORY */}
      <div className="flex flex-wrap gap-3">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setSelectedCategory(cat.key)}
            className={`px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition-all border 
              ${selectedCategory === cat.key
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
              }`}
          >
            {cat.icon}
            {cat.label}
          </button>
        ))}
      </div>

      {/* LOADING */}
      {loading && (
        <div className="text-center py-20 text-gray-500 text-lg">
          Memuat ide konten...
        </div>
      )}

      {/* LIST IDEA */}
      {!loading && normalIdeas.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {normalIdeas.map((idea) => (
            <div key={idea.id}>
              <IdeaCard
                {...idea}
                viral_score={idea.viral_score}
                forecastViralScore={idea.forecastViralScore ?? 0}
                onSave={() => onSaveIdea(idea)}
                onAddToPlanner={() => onAddToPlanner(idea)}
              />
            </div>
          ))}
        </div>
      )}

      {/* SAVED */}
      {!loading && savedIdeas.length > 0 && (
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ide Konten Saya</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {savedIdeas.map((idea) => (
              <div key={idea.id} className="border-2 border-orange-500 rounded-xl">
                <IdeaCard
                  {...idea}
                  viral_score={idea.viral_score}
                  forecastViralScore={idea.forecastViralScore}
                  onSave={() => onSaveIdea(idea)}
                  onAddToPlanner={() => onAddToPlanner(idea)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EMPTY */}
      {!loading && filteredIdeas.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-gray-600 text-xl font-medium">Tidak ada ide yang cocok.</p>
          <p className="text-gray-400 mt-1">Coba ubah filter atau kata pencarian.</p>
        </div>
      )}

      {/* MODAL */}
      {showPlannerModal && selectedIdea && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold mb-4">Tambah ke Content Planner</h3>

            <p className="mb-2 font-medium">{selectedIdea.title}</p>

            <div className="flex flex-col gap-3 mb-4">
              <label>
                Tanggal:
                <input
                  type="date"
                  value={plannedDate}
                  onChange={(e) => setPlannedDate(e.target.value)}
                  className="w-full mt-1 p-2 border rounded"
                />
              </label>

              <label>
                Jam:
                <input
                  type="time"
                  value={plannedTime}
                  onChange={(e) => setPlannedTime(e.target.value)}
                  className="w-full mt-1 p-2 border rounded"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowPlannerModal(false)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Batal
              </button>
              <button
                onClick={addToPlanner}
                className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default BankIdeation;
