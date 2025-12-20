import React, { useEffect, useState } from 'react';
import { Plus, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import TemplateCard from './TemplateCard';

interface BrandAsset {
  id: number;
  name: string;
  type: 'image' | 'pdf' | 'color' | 'font';
  file_url?: string;
}

const SocialMediaKit: React.FC = () => {
  const navigate = useNavigate();
  const [userAssets, setUserAssets] = useState<BrandAsset[]>([]);
  const [loading, setLoading] = useState(false);

  const templates = [
    { id: 1, type: 'Feed Post', title: 'Promo Product', preview: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg' },
    { id: 2, type: 'Stories', title: 'Behind The Scenes', preview: 'https://images.pexels.com/photos/1337384/pexels-photo-1337384.jpeg' },
    { id: 3, type: 'Reels', title: 'Tutorial Quick', preview: 'https://images.pexels.com/photos/1051838/pexels-photo-1051838.jpeg' },
    { id: 4, type: 'Carousel', title: 'Tips Marketing', preview: 'https://images.pexels.com/photos/1181263/pexels-photo-1181263.jpeg' },
  ];

  // Fetch assets milik user
  const fetchUserAssets = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('brand_assets')
      .select('*')
      .eq('user_id', user.id);

    if (error) console.error('Fetch assets error:', error);
    else setUserAssets(data as BrandAsset[]);
  };

  useEffect(() => {
    fetchUserAssets();
  }, []);

  // Upload file per user
  const handleUpload = async (assetType: BrandAsset['type'], file: File, name: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert('User not logged in');

    setLoading(true);
    try {
    const fileExt = file.name.split('.').pop();
const fileName = `${crypto.randomUUID()}.${fileExt}`;
const filePath = `${user.id}/${fileName}`;

const { error: uploadError } = await supabase.storage
  .from('brand-assets')
  .upload(filePath, file, { upsert: true });

if (uploadError) throw uploadError;


      // Insert record ke tabel brand_assets
      const { error: insertError } = await supabase
        .from('brand_assets')
        .insert([{ user_id: user.id, name, type: assetType, file_url: filePath }]);

      if (insertError) throw insertError;

      fetchUserAssets();
    } catch (err: any) {
      console.error('Upload error:', err.message);
      alert('Upload gagal: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Generate public URL untuk preview image
  const getFileUrl = (filePath?: string) => {
    if (!filePath) return null;
    return supabase.storage.from('brand-assets').getPublicUrl(filePath).data.publicUrl;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-6 md:p-12 space-y-14">

      {/* HEADER */}
      <header className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Social Media Kit</h1>
        <p className="text-gray-600 text-base md:text-lg max-w-2xl mt-2">
          Kelola aset brand dan gunakan template desain premium untuk branding yang konsisten dan profesional.
        </p>
      </header>

      {/* TEMPLATES */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-800">Template Desain</h2>
          <button
            onClick={() => navigate('/editor')}
            className="bg-gradient-to-r from-indigo-600 to-purple-500 text-white px-5 py-2.5 rounded-xl font-medium shadow hover:opacity-90 flex items-center gap-2"
          >
            <Plus className="h-5 w-5" /> Create Your Own
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              {...template}
              onUseTemplate={() => navigate(`/editor/${template.id}`)}
              onPreviewTemplate={() => window.open(template.preview, '_blank')}
            />
          ))}
        </div>
      </section>

      {/* BRAND ASSETS */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Aset Brand</h2>
        <div className="grid grid-cols-2 gap-4">
          {['Logo', 'Brand Guideline', 'Color Palette', 'Typography'].map((name, index) => {
            const asset = userAssets.find(a => a.name === name);
            return (
              <div key={index} className="bg-white/40 backdrop-blur-md border border-gray-200 rounded-xl shadow-md hover:shadow-lg transition-all p-4 flex flex-col items-center">
                <div className="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center mb-3 border border-gray-200 overflow-hidden">
                  {asset?.file_url && asset.type === 'image' ? (
                    <img src={getFileUrl(asset.file_url)} alt={asset.name} className="w-full h-full object-contain" />
                  ) : asset?.file_url ? (
                    <span className="text-xs text-gray-600 text-center">{asset.file_url.split('/').pop()}</span>
                  ) : (
                    <span className="text-gray-500 text-sm text-center">{name}</span>
                  )}
                </div>
                <label className="cursor-pointer bg-gradient-to-r from-indigo-600 to-purple-500 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-medium shadow hover:opacity-90">
                  <Upload className="h-3 w-3" /> Upload
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => e.target.files && handleUpload(
                      name === 'Logo' ? 'image' :
                      name === 'Brand Guideline' ? 'pdf' :
                      name === 'Color Palette' ? 'color' : 'font',
                      e.target.files[0],
                      name
                    )}
                  />
                </label>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  );
};

export default SocialMediaKit;
