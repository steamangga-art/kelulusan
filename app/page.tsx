"use client";

import { useEffect, useState } from "react";
import SearchForm from "@/components/SearchForm";
import Countdown from "@/components/Countdown";
import { supabase } from "@/lib/supabase";
import { Settings } from "@/lib/types";
import { GraduationCap, Loader2, Calendar } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export default function Home() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase.from("settings").select("*").single();
        if (error) throw error;
        setSettings(data);
        
        const now = new Date();
        const target = new Date(data.announcement_date);
        if (now >= target) {
          setIsReady(true);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-10 h-10 animate-spin text-zinc-300" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-16 lg:px-8 lg:py-20">
        <div className="text-center mb-8 sm:mb-12">
          {settings?.school_logo_url ? (
            <img 
              src={settings.school_logo_url} 
              alt="School Logo" 
              className="h-16 sm:h-24 w-auto mx-auto mb-6 sm:mb-8 object-contain animate-in fade-in zoom-in duration-700"
            />
          ) : (
            <div className="inline-flex items-center justify-center p-3 sm:p-4 bg-black text-white rounded-2xl sm:rounded-3xl mb-6 sm:mb-8 shadow-xl shadow-black/10">
              < GraduationCap className="w-10 h-10 sm:w-12 sm:h-12" />
            </div>
          )}
          
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 mb-3 sm:mb-4 uppercase leading-tight">
            Pengumuman Kelulusan
          </h1>
          <p className="text-lg sm:text-2xl font-bold text-zinc-800 dark:text-zinc-200 mb-1 sm:mb-2 px-2">
            {settings?.school_name || "Portal Kelulusan"}
          </p>
          <p className="text-xs sm:text-lg text-zinc-500 dark:text-zinc-400 font-bold tracking-[0.2em] uppercase">
            Tahun Ajaran {settings?.academic_year || "2023/2024"}
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          {!isReady && settings?.announcement_date ? (
            <div className="bg-white dark:bg-zinc-900 p-6 sm:p-10 md:p-12 rounded-[2rem] sm:rounded-[3rem] shadow-2xl shadow-zinc-200/50 dark:shadow-none border border-zinc-100 dark:border-zinc-800 text-center animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-600 dark:text-zinc-300 text-[10px] sm:text-xs font-bold mb-6 sm:mb-8 uppercase tracking-widest">
                <Calendar className="w-3.5 h-3.5" />
                Jadwal Pengumuman
              </div>
              
              <h2 className="text-lg sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2 sm:mb-4 px-2">
                {format(new Date(settings.announcement_date), "EEEE, d MMMM yyyy", { locale: id })}
              </h2>
              <p className="text-2xl sm:text-4xl font-black text-black dark:text-white mb-8 sm:mb-12">
                Pukul {format(new Date(settings.announcement_date), "HH:mm")} WIB
              </p>

              <div className="px-1 sm:px-0">
                <Countdown 
                  targetDate={new Date(settings.announcement_date)} 
                  onComplete={() => setIsReady(true)} 
                />
              </div>
              
              <div className="mt-10 sm:mt-12 pt-6 sm:pt-8 border-t border-zinc-100 dark:border-zinc-800 px-2 sm:px-4">
                <p className="text-xs sm:text-sm text-zinc-400 font-bold leading-relaxed uppercase tracking-wider">
                  Silakan kembali lagi saat waktu pengumuman tiba.<br className="hidden sm:block" />
                  Siapkan NISN untuk pengecekan.
                </p>
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <SearchForm />
            </div>
          )}
        </div>

        <div className="mt-16 sm:mt-24 text-center px-4">
          <p className="text-zinc-400 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] leading-loose">
            &copy; {new Date().getFullYear()} {settings?.school_name || "SKABIMA"} <br className="sm:hidden" /> • Graduation Portal
          </p>
        </div>
      </div>
    </main>
  );
}
