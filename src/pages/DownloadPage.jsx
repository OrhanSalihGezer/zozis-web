import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Apple, ArrowLeft, CheckCircle2, Clock3, Download, Monitor, Terminal } from "lucide-react";

const FALLBACK_RELEASE = {
  url: "https://github.com/OrhanSalihGezer/zozis-uygulama/releases/latest/download/Zozis.Setup.0.0.1.exe",
  version: "0.0.1",
};

const platforms = [
  { id: "windows", name: "Windows", detail: ".exe kurulum dosyası", icon: Monitor },
  { id: "macos", name: "macOS", detail: "Mac uygulaması", icon: Apple },
  { id: "linux", name: "Linux", detail: "Linux paketi", icon: Terminal },
];

function detectPlatform() {
  const platform = [navigator.userAgentData?.platform, navigator.platform, navigator.userAgent]
    .find(Boolean)
    ?.toLowerCase() || "";

  if (/windows|win32|win64/i.test(platform)) return "windows";
  if (/mac|darwin/i.test(platform)) return "macos";
  if (/linux|x11/i.test(platform)) return "linux";
  return "unknown";
}

function DownloadPage() {
  const detectedPlatform = detectPlatform();
  const [selectedPlatform, setSelectedPlatform] = useState(detectedPlatform);
  const [release, setRelease] = useState(FALLBACK_RELEASE);

  useEffect(() => {
    fetch("/api/latest-exe")
      .then((response) => response.headers.get("content-type")?.includes("application/json") ? response.json() : null)
      .then((latest) => {
        if (latest?.url) setRelease({ url: latest.url, version: latest.version });
      })
      .catch(() => {});
  }, []);

  const isWindows = selectedPlatform === "windows";
  const selected = platforms.find((platform) => platform.id === selectedPlatform);

  return (
    <main className="min-h-[75vh] bg-[#a3e6cd] px-4 py-10 font-sans text-slate-900 md:py-16">
      <div className="mx-auto max-w-4xl">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-black text-slate-700 hover:text-slate-950">
          <ArrowLeft className="h-4 w-4" /> Ana sayfaya dön
        </Link>

        <section className="rounded-[2rem] border-4 border-slate-900 bg-[#c1f0df] p-6 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] md:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-3 py-1 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Cihazına uygun sürüm
            </span>
            <h1 className="mt-5 text-3xl font-black tracking-tight md:text-5xl">Zozis masaüstü uygulaması</h1>
            <p className="mt-3 text-sm font-bold leading-relaxed text-slate-700">
              İşletim sistemini algıladık. Uygun sürümü seçip indirebilirsin.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {platforms.map(({ id, name, detail, icon: Icon }) => {
              const available = id === "windows";
              const active = selectedPlatform === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedPlatform(id)}
                  className={`rounded-2xl border-3 border-slate-900 p-5 text-left shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition ${active ? "bg-[#26cc94]" : "bg-white hover:-translate-y-0.5"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Icon className="h-7 w-7" />
                    {available ? <CheckCircle2 className="h-5 w-5" /> : <Clock3 className="h-5 w-5 text-slate-500" />}
                  </div>
                  <h2 className="mt-4 text-lg font-black">{name}</h2>
                  <p className="mt-1 text-xs font-bold text-slate-700">{detail}</p>
                  <p className={`mt-4 text-xs font-black ${available ? "text-emerald-950" : "text-slate-500"}`}>
                    {available ? `Hazır · v${release.version}` : "Yakında"}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            {isWindows ? (
              <a
                href={release.url}
                className="inline-flex items-center justify-center gap-3 rounded-xl border-3 border-slate-900 bg-[#26cc94] px-7 py-4 text-base font-black shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition hover:-translate-y-0.5 hover:bg-[#1eb883]"
              >
                <Download className="h-5 w-5" /> Windows için indir · v{release.version}
              </a>
            ) : selected ? (
              <div className="mx-auto max-w-xl rounded-2xl border-2 border-slate-900 bg-white p-4 text-sm font-bold text-slate-700">
                {selected.name} sürümü henüz hazır değil. Windows sürümü şu an indirilebilir.
              </div>
            ) : (
              <div className="mx-auto max-w-xl rounded-2xl border-2 border-slate-900 bg-white p-4 text-sm font-bold text-slate-700">
                İşletim sistemi algılanamadı. Windows sürümü indirilebilir; macOS ve Linux sürümleri yakında.
              </div>
            )}
            <p className="mt-4 text-xs font-bold text-slate-600">Yeni GitHub sürümü yayımlanınca en güncel Windows dosyası burada görünür.</p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default DownloadPage;
