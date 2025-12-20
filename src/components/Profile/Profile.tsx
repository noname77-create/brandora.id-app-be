import React, { useEffect, useState } from "react";
import { supabase } from "../../supabaseClient";

const Profile: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    business_name: "",
    address: "",
  });

  // ============================
  // 1. LOAD PROFILE FROM SUPABASE
  // ============================
  const getProfile = async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.log("No user found");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) {
      console.log("Error loading profile:", error);
    } else if (data) {
      setProfile({
        full_name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || "",
        business_name: data.business_name || "",
        address: data.address || "",
      });
    }

    setLoading(false);
  };

  // Load when page opens
  useEffect(() => {
    getProfile();
  }, []);

  // ============================
  // 2. HANDLE INPUT CHANGE
  // ============================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  // ============================
  // 3. SAVE PROFILE UPDATE
  // ============================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update(profile)
      .eq("id", user.id);

    if (error) console.log("Update error:", error);
  };

  if (loading)
    return <div className="p-8 text-center text-lg">Loading profile...</div>;

  return (
    <div className="p-8 min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* MAIN PROFILE CARD */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">
              Informasi Profil
            </h2>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-orange-500 text-orange-600 hover:bg-orange-50 transition-all"
            >
              {isEditing ? "Batal" : "Edit Profil"}
            </button>
          </div>

          {/* Avatar */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-white flex items-center justify-center text-3xl font-bold shadow-lg">
              {profile.full_name ? profile.full_name.charAt(0) : "?"}
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                {profile.full_name || "Nama Belum Diisi"}
              </h3>
              <p className="text-gray-500 text-sm">
                Pemilik {profile.business_name || "Bisnis Anda"}
              </p>
              <p className="text-gray-500 text-sm">
                {profile.email} • {profile.phone}
              </p>
            </div>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  name="full_name"
                  disabled={!isEditing}
                  value={profile.full_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  disabled={!isEditing}
                  value={profile.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  No. Telepon
                </label>
                <input
                  type="text"
                  name="phone"
                  disabled={!isEditing}
                  value={profile.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Nama Bisnis
                </label>
                <input
                  type="text"
                  name="business_name"
                  disabled={!isEditing}
                  value={profile.business_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Alamat
              </label>
              <textarea
                name="address"
                disabled={!isEditing}
                value={profile.address}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-orange-500"
              />
            </div>

            {isEditing && (
              <div className="text-right">
                <button
                  type="submit"
                  className="px-6 py-2 bg-orange-600 text-white rounded-lg font-medium shadow-md hover:bg-orange-700 transition-all"
                >
                  Simpan Perubahan
                </button>
              </div>
            )}
          </form>
        </div>

        {/* RIGHT SIDEBAR (STATIC) */}
        <div className="space-y-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Statistik Bisnis
            </h2>

            <ul className="space-y-3 text-sm text-gray-700">
              <li className="flex justify-between">
                <span>Total Followers</span>
                <span className="font-semibold text-gray-900">13.8K</span>
              </li>
              <li className="flex justify-between">
                <span>Posts Published</span>
                <span className="font-semibold text-gray-900">156</span>
              </li>
              <li className="flex justify-between">
                <span>Engagement Rate</span>
                <span className="font-semibold text-gray-900">8.7%</span>
              </li>
              <li className="flex justify-between">
                <span>Member Since</span>
                <span className="font-semibold text-gray-900">Jan 2024</span>
              </li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-white rounded-2xl shadow-xl border border-orange-100 p-6 text-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Subscription
            </h2>

            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center text-2xl mb-3">
                🔥
              </div>

              <p className="font-semibold text-gray-900">Premium Plan</p>
              <p className="text-sm text-gray-500">
                Berlaku hingga 15 Jan 2025
              </p>

              <button className="mt-4 px-5 py-2 bg-orange-600 text-white rounded-lg font-medium shadow-md hover:bg-orange-700 transition-all">
                Upgrade Plan
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Kontak Info
            </h2>

            <ul className="space-y-3 text-sm text-gray-700">
              <li>📍 Jakarta Selatan, Indonesia</li>
              <li>🏷️ Makanan & Minuman</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
