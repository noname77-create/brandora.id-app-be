import React, { useState } from "react";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { supabase } from "../../supabaseClient";

interface RegisterProps {
  onSuccess: () => void; // pindah ke login atau dashboard setelah daftar
  onGoLogin: () => void; 
}

const Register: React.FC<RegisterProps> = ({ onSuccess, onGoLogin }) => {

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (password !== confirmPass) {
      setErrorMsg("Password dan konfirmasi password tidak sama.");
      return;
    }

    setLoading(true);

    // REGISTER KE SUPABASE AUTH
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      setErrorMsg(error.message);
      return;
    }

    // INSERT PROFILE KE TABLE PROFILES
    if (data.user) {
      await supabase.from("profiles").insert([
        {
          id: data.user.id,
          full_name: fullName,
          avatar_url: null,
        },
      ]);
    }

    setLoading(false);
    setSuccessMsg("Akun berhasil dibuat! Silakan login.");
    onSuccess();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A2342] via-[#0F3057] to-[#145DA0] flex items-center justify-center p-6">

      <div className="w-full max-w-lg bg-white shadow-2xl rounded-3xl border border-neutral-200 px-10 py-12">

        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900">
            Daftar Akun
          </h1>
          <p className="text-neutral-500 text-sm mt-1">
            Buat akun baru untuk masuk ke Brandora.id
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6">
          {errorMsg && (
            <p className="text-center text-red-500 text-sm">{errorMsg}</p>
          )}
          {successMsg && (
            <p className="text-center text-green-600 text-sm">{successMsg}</p>
          )}

          {/* FULL NAME */}
          <div>
            <label className="block text-neutral-700 font-medium text-sm mb-2">
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="
                  w-full bg-neutral-50 border border-neutral-300 
                  text-neutral-800 pl-10 pr-4 py-3 rounded-xl 
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent
                "
                  placeholder="Nama Lengkap"
                required
                
              />
            </div>
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-neutral-700 font-medium text-sm mb-2">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="
                  w-full bg-neutral-50 border border-neutral-300 
                  text-neutral-800 pl-10 pr-4 py-3 rounded-xl 
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent
                "
                 placeholder="Email"
                required
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-neutral-700 font-medium text-sm mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="
                  w-full bg-neutral-50 border border-neutral-300 
                  text-neutral-800 pl-10 pr-12 py-3 rounded-xl 
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent
                "
                 placeholder="Password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 h-5 w-5 text-neutral-400 hover:text-neutral-700"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label className="block text-neutral-700 font-medium text-sm mb-2">
              Konfirmasi Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className="
                  w-full bg-neutral-50 border border-neutral-300 
                  text-neutral-800 pl-10 pr-12 py-3 rounded-xl 
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent
                "
                 placeholder="Konfirmasi Password"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-3 h-5 w-5 text-neutral-400 hover:text-neutral-700"
              >
                {showConfirm ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="
              w-full bg-blue-600 text-white py-3 rounded-xl font-semibold
              shadow-lg hover:bg-blue-700 active:scale-[0.97]
              transition-all disabled:bg-blue-400
            "
          >
            {loading ? "Memproses..." : "Daftar Sekarang"}
          </button>
        </form>

{/* ➜ LINK KEMBALI KE LOGIN */}
        <p className="text-center text-neutral-600 text-sm mt-6">
          Sudah punya akun?{" "}
          <button
            onClick={onGoLogin}
            className="text-blue-600 font-semibold hover:underline"
          >
            Masuk di sini
          </button>
        </p>
      </div>
    </div>
  );
};

export default Register;
