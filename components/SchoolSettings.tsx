"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Settings } from "@/lib/types";
import { Save, Loader2, Image as ImageIcon, School, Calendar, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SchoolSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    school_name: "",
    school_logo_url: "",
    academic_year: "",
    announcement_date: "",
  });
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase.from("settings").select("*").single();
      
      if (error && error.code !== "PGRST116") throw error;
      
      if (data) {
        // Konversi UTC dari DB ke local time untuk input datetime-local
        const date = new Date(data.announcement_date);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        const localDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;

        setSettings({
          ...data,
          announcement_date: localDateTime,
        });
      } else {
        // Default jika data belum ada
        setSettings({
          school_name: "",
          school_logo_url: "",
          academic_year: "",
          announcement_date: new Date().toISOString().slice(0, 16),
        });
      }
    } catch (err) {
      console.error("Error fetching settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      // Simpan ke DB (akan dikonversi ke UTC oleh supabase)
      const { error } = await supabase.from("settings").upsert({
        id: settings.id || undefined,
        school_name: settings.school_name,
        school_logo_url: settings.school_logo_url,
        academic_year: settings.academic_year,
        announcement_date: new Date(settings.announcement_date).toISOString(),
      });

      if (error) throw error;
      setMessage({ text: "Pengaturan berhasil disimpan.", type: "success" });
      fetchSettings(); // Refresh data
    } catch (err: any) {
      console.error("Error saving settings:", err);
      setMessage({ text: err.message || "Gagal menyimpan pengaturan.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center p-12">
      <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
    </div>
  );

  return (
    <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-zinc-200">
      <h2 className="text-xl font-black mb-8 flex items-center gap-3 uppercase tracking-tight">
        <div className="p-2 bg-zinc-100 rounded-lg">
          <School className="w-5 h-5" />
        </div>
        Identitas & Jadwal
      </h2>

      <div className="space-y-6">
        <div>
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-2">
            Nama Sekolah
          </label>
          <div className="relative">
            <School className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
            <input
              type="text"
              required
              value={settings.school_name}
              onChange={(e) => setSettings({ ...settings, school_name: e.target.value })}
              className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:border-black focus:ring-4 focus:ring-black/5 outline-none transition-all font-medium"
              placeholder="Contoh: SMK Negeri 1 Jakarta"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-2">
            Logo Sekolah (URL)
          </label>
          <div className="relative">
            <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
            <input
              type="url"
              required
              value={settings.school_logo_url}
              onChange={(e) => setSettings({ ...settings, school_logo_url: e.target.value })}
              className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:border-black focus:ring-4 focus:ring-black/5 outline-none transition-all font-medium"
              placeholder="https://example.com/logo.png"
            />
          </div>
          {settings.school_logo_url && (
            <div className="mt-4 flex justify-center p-6 bg-zinc-50 rounded-2xl border border-zinc-100 border-dashed">
              <img src={settings.school_logo_url} alt="Logo Preview" className="h-20 object-contain" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-2">
              Tahun Ajaran
            </label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
              <input
                type="text"
                required
                value={settings.academic_year}
                onChange={(e) => setSettings({ ...settings, academic_year: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:border-black focus:ring-4 focus:ring-black/5 outline-none transition-all font-medium"
                placeholder="2023/2024"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-2">
              Waktu Pengumuman
            </label>
            <div className="relative">
              <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
              <input
                type="datetime-local"
                required
                value={settings.announcement_date}
                onChange={(e) => setSettings({ ...settings, announcement_date: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:border-black focus:ring-4 focus:ring-black/5 outline-none transition-all font-medium"
              />
            </div>
          </div>
        </div>
      </div>

      {message && (
        <div className={cn(
          "mt-8 p-4 rounded-xl text-sm font-bold flex items-center gap-3 animate-in fade-in zoom-in duration-300",
          message.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
        )}>
          <div className={cn(
            "w-2 h-2 rounded-full",
            message.type === "success" ? "bg-emerald-500" : "bg-red-500"
          )} />
          {message.text}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full mt-8 py-4 bg-black text-white rounded-2xl font-black hover:bg-zinc-800 transition-all disabled:bg-zinc-300 flex items-center justify-center gap-2 shadow-xl shadow-black/10 active:scale-[0.98]"
      >
        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
        SIMPAN PERUBAHAN
      </button>
    </form>
  );
}
