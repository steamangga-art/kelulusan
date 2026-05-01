"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { supabase } from "@/lib/supabase";
import { Graduate } from "@/lib/types";
import { Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ExcelUpload() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setMessage(null);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        // Map excel columns to database columns
        // Expected columns: NAMA, NIS, NISN, KONSENTRASI, STATUS
        const graduates: Graduate[] = data.map((item) => ({
          nama: item.NAMA || item.nama || item.Nama,
          nis: String(item.NIS || item.nis),
          nisn: String(item.NISN || item.nisn),
          konsentrasi: item.KONSENTRASI || item.konsentrasi || item.Konsentrasi,
          status: item.STATUS || item.status || item.Status,
        }));

        if (graduates.length === 0) {
          throw new Error("Data Excel kosong atau format tidak sesuai.");
        }

        const { error } = await supabase.from("graduates").upsert(graduates, {
          onConflict: "nis",
        });

        if (error) throw error;

        setMessage({ text: `Berhasil mengunggah ${graduates.length} data.`, type: "success" });
      } catch (err: any) {
        console.error(err);
        setMessage({ text: err.message || "Gagal mengunggah data.", type: "error" });
      } finally {
        setLoading(false);
        // Reset input
        e.target.value = "";
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="w-full max-w-md p-6 bg-white rounded-xl shadow-sm border border-zinc-200">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Upload className="w-5 h-5" />
        Upload Data Kelulusan
      </h2>
      <p className="text-sm text-zinc-500 mb-6">
        Format Excel: NAMA, NIS, NISN, KONSENTRASI, STATUS
      </p>

      <div className="relative">
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={handleFileUpload}
          disabled={loading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        <div
          className={cn(
            "flex flex-col items-center justify-center py-10 border-2 border-dashed rounded-lg transition-colors",
            loading ? "bg-zinc-50 border-zinc-300" : "hover:bg-zinc-50 border-zinc-300 border-primary/20 hover:border-primary/50"
          )}
        >
          {loading ? (
            <>
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-2" />
              <p className="text-sm font-medium">Memproses data...</p>
            </>
          ) : (
            <>
              <Upload className="w-10 h-10 text-zinc-400 mb-2" />
              <p className="text-sm font-medium">Klik atau drop file Excel di sini</p>
              <p className="text-xs text-zinc-400 mt-1">.xlsx atau .xls</p>
            </>
          )}
        </div>
      </div>

      {message && (
        <div
          className={cn(
            "mt-4 p-3 rounded-lg flex items-start gap-3 text-sm",
            message.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"
          )}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <p>{message.text}</p>
        </div>
      )}
    </div>
  );
}
