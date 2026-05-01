"use client";

import { useEffect, useState } from "react";
import ExcelUpload from "@/components/ExcelUpload";
import SchoolSettings from "@/components/SchoolSettings";
import StudentManager from "@/components/StudentManager";
import { Settings, Users, Upload, LayoutDashboard, LogOut, Loader2, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"settings" | "students" | "upload">("settings");
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
      } else {
        setLoading(false);
      }
    };
    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-10 h-10 animate-spin text-zinc-300" />
      </div>
    );
  }

  const tabs = [
    { id: "settings", label: "Pengaturan", icon: Settings },
    { id: "students", label: "Data Siswa", icon: Users },
    { id: "upload", label: "Import Excel", icon: Upload },
  ];

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-6 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 sm:mb-12">
          <div className="flex items-center justify-between w-full md:w-auto">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-2.5 sm:p-3 bg-black text-white rounded-xl sm:rounded-2xl shadow-xl shadow-black/10">
                <LayoutDashboard className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div>
                <h1 className="text-xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-zinc-50">Admin Panel</h1>
                <p className="text-xs sm:text-sm text-zinc-500 font-bold uppercase tracking-widest">Dashboard Kelulusan</p>
              </div>
            </div>
            
            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 md:hidden bg-white border border-zinc-200 rounded-xl"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className={cn(
            "flex flex-col md:flex-row items-stretch md:items-center gap-4 transition-all duration-300",
            isMenuOpen ? "flex" : "hidden md:flex"
          )}>
            <div className="flex flex-col md:flex-row bg-white p-1.5 rounded-2xl border border-zinc-200 shadow-sm gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setIsMenuOpen(false);
                  }}
                  className={cn(
                    "flex items-center gap-3 px-5 py-3 md:py-2.5 rounded-xl text-sm font-black transition-all whitespace-nowrap uppercase tracking-wider",
                    activeTab === tab.id
                      ? "bg-black text-white shadow-lg shadow-black/10"
                      : "text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50"
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 p-3 sm:p-3.5 bg-red-50 text-red-600 rounded-2xl border border-red-100 hover:bg-red-100 transition-colors font-bold text-sm"
            >
              <LogOut className="w-5 h-5" />
              <span className="md:hidden">Logout</span>
            </button>
          </div>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === "settings" && <SchoolSettings />}
          {activeTab === "students" && <StudentManager />}
          {activeTab === "upload" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              <div className="lg:col-span-2">
                <ExcelUpload />
              </div>
              <div className="bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-zinc-200 h-fit">
                <h3 className="font-black text-lg mb-6 flex items-center gap-2 uppercase tracking-tight">
                  <Upload className="w-5 h-5" />
                  Petunjuk Import
                </h3>
                <ul className="space-y-6 text-sm text-zinc-600">
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-zinc-900 rounded-xl flex items-center justify-center font-black text-white text-xs">1</span>
                    <p className="leading-relaxed">Gunakan file Excel dengan kolom: <strong className="text-black">NAMA, NIS, NISN, KONSENTRASI, STATUS</strong>.</p>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-zinc-900 rounded-xl flex items-center justify-center font-black text-white text-xs">2</span>
                    <p className="leading-relaxed">Status harus mengandung kata <strong className="text-black font-black italic">"LULUS"</strong> untuk hasil yang valid.</p>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-zinc-900 rounded-xl flex items-center justify-center font-black text-white text-xs">3</span>
                    <p className="leading-relaxed">Sistem akan melakukan <strong className="text-black">Update</strong> otomatis jika NIS siswa sudah terdaftar.</p>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
