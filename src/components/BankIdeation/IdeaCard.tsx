import React, { useState } from 'react';
import { BookmarkPlus, Bookmark } from 'lucide-react';

interface IdeaCardProps {
  id: number;
  title: string;
  description: string;
  category: string;
  platform: string;
  tags: string[];
  image?: string;
  views?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  latest_engagement?: number;
  viral_score?: number;
  forecastViralScore?: number; 
  saved: boolean;

  onSave: () => void;
  onAddToPlanner: () => void;
}

const IdeaCard: React.FC<IdeaCardProps> = ({
  title,
  description,
  category,
  platform,
  tags,
  image,
  views = 0,
  likes = 0,
  comments = 0,
  shares = 0,
  viral_score,
  forecastViralScore,
  saved,
  onSave,
  onAddToPlanner,
}) => {
  const [showDetail, setShowDetail] = useState(false);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Ide Content": return "bg-blue-100 text-blue-700";
      case "Inspirasi Caption": return "bg-green-100 text-green-700";
      case "Strategi Marketing": return "bg-purple-100 text-purple-700";
      case "Trending Topic": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <>
      <div className="bg-white p-4 rounded-xl shadow-sm border hover:shadow-lg transition-all flex flex-col group">

        {/* IMAGE */}
        <div className="w-full h-40 rounded-lg overflow-hidden mb-4 relative">
          {image ? (
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse" />
          )}
        </div>

        {/* HEADER */}
        <div className="flex justify-between items-center mb-3">
          <span className={`px-2 py-1 text-xs rounded-full font-medium ${getCategoryColor(category)}`}>
            {category}
          </span>

          <button
            onClick={onSave}
            className={`p-1 rounded-lg ${saved ? "text-blue-600" : "text-gray-400"} hover:bg-gray-50`}
          >
            {saved ? <Bookmark className="h-5 w-5" /> : <BookmarkPlus className="h-5 w-5" />}
          </button>
        </div>

        {/* TEXT */}
        <h3 className="font-semibold text-gray-800 mb-1 line-clamp-2">{title}</h3>
        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{description}</p>

        {/* METRICS */}
        <div className="text-xs text-gray-500 mb-2">
          <p>Views: {views}</p>
          <p>Likes: {likes}</p>
          <p>Comments: {comments}</p>
          <p>Shares: {shares}</p>

          {viral_score !== undefined && (
            <p className="font-medium text-purple-600">
              🔥 Viral Score: {viral_score.toFixed(2)}
            </p>
          )}

          {forecastViralScore !== undefined && (
            <p className="font-medium text-orange-500">
              📈 Prediksi Besok: {forecastViralScore.toFixed(2)}
            </p>
          )}
        </div>

        {/* TAGS */}
        <div className="flex flex-wrap gap-2 mb-4">
          {tags.map((tag, i) => (
            <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
              #{tag}
            </span>
          ))}
        </div>

        {/* BUTTONS */}
        <div className="grid grid-cols-2 gap-2 mt-auto">
          <button
            onClick={onAddToPlanner}
            className="bg-orange-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition"
          >
            Tambah ke Planner
          </button>

          <button
            onClick={() => setShowDetail(true)}
            className="bg-blue-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-600 transition"
          >
            Detail
          </button>
        </div>
      </div>

      {/* DETAIL MODAL */}
      {showDetail && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg relative shadow-xl">

            <button
              onClick={() => setShowDetail(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-black"
            >
              ✕
            </button>

            <h3 className="text-lg font-bold mb-2">{title}</h3>
            <p className="text-gray-700 mb-4">{description}</p>

            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((tag, i) => (
                <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                  #{tag}
                </span>
              ))}
            </div>

            <p className="text-gray-500 text-sm">Views: {views}</p>
            <p className="text-gray-500 text-sm">Likes: {likes}</p>
            <p className="text-gray-500 text-sm">Comments: {comments}</p>
            <p className="text-gray-500 text-sm">Shares: {shares}</p>

            {viral_score !== undefined && (
              <p className="text-purple-600 text-sm font-semibold">
                🔥 Viral Score: {viral_score.toFixed(2)}
              </p>
            )}

            {forecastViralScore !== undefined && (
              <p className="text-orange-500 text-sm font-semibold">
                📈 Prediksi Besok: {forecastViralScore.toFixed(2)}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default IdeaCard;
