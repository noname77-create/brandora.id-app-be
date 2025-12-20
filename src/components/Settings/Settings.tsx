import React, { useState, useEffect } from "react";

const Settings: React.FC = () => {
  // States
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    marketing: true,
    updates: true,
  });
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [language, setLanguage] = useState<"id" | "en">("id");
  const [integrations, setIntegrations] = useState({
    instagram: true,
    facebook: false,
    tiktok: true,
    linkedin: false,
  });

  // Dark mode effect
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (theme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      // system default
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      prefersDark
        ? document.documentElement.classList.add("dark")
        : document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const toggleIntegration = (platform: keyof typeof integrations) => {
    setIntegrations((prev) => ({
      ...prev,
      [platform]: !prev[platform],
    }));
  };

  return (
    <div className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900 transition-colors">
      <div className="max-w-6xl mx-auto space-y-10">

        {/* ==================== HEADER ==================== */}
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Settings
        </h1>

        {/* ==================== PLATFORM INTEGRATION ==================== */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
            Integrasi Platform
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {Object.entries(integrations).map(([platform, connected]) => (
              <div
                key={platform}
                className="group p-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-white to-gray-50 dark:from-gray-700 dark:to-gray-800 hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <div
                  className={`w-14 h-14 rounded-xl flex items-center justify-center text-white text-lg font-semibold mx-auto mb-4 shadow-md ${
                    platform === "instagram"
                      ? "bg-gradient-to-br from-pink-400 to-pink-600"
                      : platform === "facebook"
                      ? "bg-blue-600"
                      : platform === "tiktok"
                      ? "bg-black"
                      : "bg-blue-700"
                  }`}
                >
                  {platform.substring(0, 2).toUpperCase()}
                </div>
                <p className="capitalize text-center font-medium text-gray-900 dark:text-gray-100 mb-3">
                  {platform}
                </p>
                <button
                  onClick={() => toggleIntegration(platform as keyof typeof integrations)}
                  className={`w-full py-2 rounded-xl text-sm font-medium transition-all ${
                    connected
                      ? "bg-red-500 text-white hover:bg-red-600"
                      : "bg-green-500 text-white hover:bg-green-600"
                  }`}
                >
                  {connected ? "Disconnect" : "Connect"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ==================== NOTIFICATIONS & THEME ==================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Notifications */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg p-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
              Notifikasi
            </h2>
            {Object.keys(notifications).map((key) => (
              <div
                key={key}
                className="flex items-center justify-between py-3 border-b last:border-none border-gray-200 dark:border-gray-700"
              >
                <span className="capitalize text-gray-700 dark:text-gray-300">
                  {key === "email"
                    ? "Email Notifications"
                    : key === "push"
                    ? "Push Notifications"
                    : key === "marketing"
                    ? "Marketing Updates"
                    : "Product Updates"}
                </span>
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications[key as keyof typeof notifications]}
                    onChange={() =>
                      setNotifications((prev) => ({
                        ...prev,
                        [key]: !prev[key as keyof typeof notifications],
                      }))
                    }
                    className="sr-only"
                  />
                  <div
                    className={`w-11 h-6 rounded-full p-1 flex items-center transition-all ${
                      notifications[key as keyof typeof notifications]
                        ? "bg-orange-500"
                        : "bg-gray-300 dark:bg-gray-600"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white shadow transform transition-all ${
                        notifications[key as keyof typeof notifications]
                          ? "translate-x-5"
                          : ""
                      }`}
                    ></div>
                  </div>
                </label>
              </div>
            ))}
          </div>

          {/* Theme & Language */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg p-8 space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Tampilan</h2>
              <div className="space-y-3">
                {["light", "dark", "system"].map((opt) => (
                  <label key={opt} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      value={opt}
                      checked={theme === opt}
                      onChange={() => setTheme(opt as "light" | "dark" | "system")}
                    />
                    <span className="capitalize text-gray-700 dark:text-gray-300">
                      {opt === "light" ? "Light Mode" : opt === "dark" ? "Dark Mode" : "System Default"}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Bahasa</h2>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as "id" | "en")}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2 focus:ring-2 focus:ring-orange-300 focus:border-orange-500 dark:bg-gray-700 dark:text-white transition-all"
              >
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;
