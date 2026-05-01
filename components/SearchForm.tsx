"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Graduate } from "@/lib/types";
import { Search, Loader2, GraduationCap, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SearchForm() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Graduate | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const { data, error } = await supabase
        .from("graduates")
        .select("*")
        .or(`nis.eq.${query},nisn.eq.${query}`)
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          setError("Data tidak ditemukan. Pastikan NIS/NISN benar.");
        } else {
          throw error;
        }
      } else {
        setResult(data);
      }
    } catch (err: any) {
      console.error(err);
      setError("Terjadi kesalahan saat mencari data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-2 sm:px-0">
      <form onSubmit={handleSearch} className="relative mb-6 sm:mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Input NIS atau NISN..."
          className="w-full h-14 sm:h-16 pl-10 sm:pl-12 pr-28 sm:pr-36 rounded-xl sm:rounded-2xl border-2 border-zinc-200 focus:border-black focus:ring-4 focus:ring-black/5 transition-all outline-none text-base sm:text-lg font-medium"
        />
        <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5 sm:w-6 sm:h-6" />
        <button
          type="submit"
          disabled={loading || !query}
          className="absolute right-2 top-2 bottom-2 px-4 sm:px-6 bg-black text-white rounded-lg sm:rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:bg-zinc-300 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base active:scale-95"
        >
          {loading ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : "Cek Status"}
        </button>
      </form>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-center gap-3 animate-in fade-in zoom-in duration-300">
          <XCircle className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
          <p className="text-sm sm:text-base font-medium">{error}</p>
        </div>
      )}

      {result && (
        <div className="bg-white rounded-[2rem] shadow-2xl shadow-zinc-200/50 overflow-hidden border border-zinc-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className={cn(
            "p-5 sm:p-6 text-white flex items-center justify-between",
            result.status.toLowerCase().includes("lulus") && !result.status.toLowerCase().includes("tidak") 
              ? "bg-emerald-500" 
              : "bg-red-500"
          )}>
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 bg-white/20 rounded-xl sm:rounded-2xl backdrop-blur-sm">
                <GraduationCap className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div>
                <h3 className="text-[10px] sm:text-xs font-bold opacity-80 uppercase tracking-widest">Hasil Pengumuman</h3>
                <p className="text-lg sm:text-2xl font-black uppercase tracking-tight">Status Kelulusan</p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-5 sm:y-6">
                <div>
                  <label className="text-[10px] sm:text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-1">Nama Lengkap</label>
                  <p className="text-lg sm:text-xl font-black text-zinc-800 leading-tight">{result.nama}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] sm:text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-1">NIS</label>
                    <p className="text-base sm:text-lg font-bold text-zinc-800">{result.nis}</p>
                  </div>
                  <div>
                    <label className="text-[10px] sm:text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-1">NISN</label>
                    <p className="text-base sm:text-lg font-bold text-zinc-800">{result.nisn}</p>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] sm:text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-1">Konsentrasi Keahlian</label>
                  <p className="text-base sm:text-lg font-bold text-zinc-800">{result.konsentrasi}</p>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center p-6 sm:p-8 bg-zinc-50 rounded-[1.5rem] sm:rounded-[2rem] border border-zinc-100">
                <p className="text-[10px] sm:text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Dinyatakan</p>
                <div className={cn(
                  "text-3xl sm:text-5xl font-black uppercase tracking-tighter px-6 py-3 sm:px-8 sm:py-4 rounded-xl sm:rounded-2xl shadow-sm",
                  result.status.toLowerCase().includes("lulus") && !result.status.toLowerCase().includes("tidak") 
                    ? "text-emerald-600 bg-white border border-emerald-100" 
                    : "text-red-600 bg-white border border-red-100"
                )}>
                  {result.status}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
