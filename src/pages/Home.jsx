import { Link } from "react-router-dom";
import { FaArrowRight, FaCheckCircle, FaFire, FaRoute, FaEdit, FaBullseye } from "react-icons/fa";
import ScrollReveal from "../components/ScrollReveal";
import ScrollProgress from "../components/ScrollProgress";
import ScrollStory from "../components/ScrollStory";
import AppDownloadLink from "../components/AppDownloadLink";
import { t } from "../i18n";

const features = [
  {
    eyebrow: t("home.story.mapEyebrow"),
    title: t("home.story.mapTitle"),
    description: t("home.story.mapDescription"),
    image: "/images/notes-app-preview.png",
    alt: "Zozis Not Yolu ekranı: haftalık akış, not paneli, klasörler ve kayıtlı not",
    icon: FaRoute,
    color: "bg-sky-200",
  },
  {
    eyebrow: t("home.story.editorEyebrow"),
    title: t("home.story.editorTitle"),
    description: t("home.story.editorDescription"),
    image: "/images/note-editor-preview.png",
    alt: "Zozis not düzenleme ekranı ve biçimlendirme araç çubuğu",
    icon: FaEdit,
    color: "bg-amber-200",
  },
  {
    eyebrow: t("home.story.settingsEyebrow"),
    title: t("home.story.settingsTitle"),
    description: t("home.story.settingsDescription"),
    image: "/images/note-settings-preview.png",
    alt: "Zozis kişiselleştirme ayarları ve haftalık not ekranı",
    icon: FaBullseye,
    color: "bg-violet-200",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-[#a3e6cd] px-4 py-8 font-sans text-slate-900 md:px-8">
      <ScrollProgress />
      <div className="mx-auto w-full max-w-6xl space-y-8 md:space-y-12">
        <ScrollReveal>
          <section className="grid items-center gap-4 overflow-hidden rounded-[2rem] border-4 border-slate-900 bg-[#c1f0df] p-6 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] md:grid-cols-2 md:p-10">
            <div className="relative z-10 space-y-5">
              <div className="inline-block rounded-xl border-2 border-slate-900 bg-[#26cc94] px-3 py-1 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">{t("home.brand")}</div>
              <h1 className="max-w-xl text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">{t("home.title")}</h1>
              <p className="max-w-xl text-sm font-bold leading-relaxed text-slate-700 md:text-base">{t("home.intro")}</p>
              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <Link to="/notes-path" className="inline-flex items-center justify-center gap-2 rounded-xl border-3 border-slate-900 bg-[#26cc94] px-6 py-3 text-sm font-black shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition hover:-translate-y-0.5 hover:bg-[#1eb883]">
                  {t("home.start")} <FaArrowRight />
                </Link>
                <AppDownloadLink />
              </div>
              <p className="text-xs font-black text-slate-600">{t("home.free")}</p>
            </div>
            <img className="mx-auto w-full max-w-lg drop-shadow-xl" src="/images/zozis-hero.svg" alt="Zozis not kartlarıyla dolu renkli çalışma masası" />
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label={t("home.statsLabel")}>
            <Stat icon={FaCheckCircle} label={t("home.stat.organize")} value={t("home.stat.organizeValue")} />
            <Stat icon={FaFire} label={t("home.stat.routine")} value={t("home.stat.routineValue")} />
            <Stat icon={FaRoute} label={t("home.stat.progress")} value={t("home.stat.progressValue")} />
          </section>
        </ScrollReveal>

        <ScrollStory chapters={features} />

        <ScrollReveal>
          <section className="rounded-[2rem] border-4 border-slate-900 bg-[#26cc94] p-7 text-center shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] md:p-10">
            <h2 className="text-3xl font-black md:text-4xl">{t("home.endTitle")}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm font-bold text-emerald-950">{t("home.endDescription")}</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-xl border-3 border-slate-900 bg-white px-6 py-3 text-sm font-black shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition hover:-translate-y-0.5">{t("home.signup")} <FaArrowRight /></Link>
              <AppDownloadLink />
            </div>
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border-3 border-slate-900 bg-[#c1f0df] p-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
      <div><p className="text-[10px] font-black uppercase text-slate-600">{label}</p><p className="text-sm font-black">{value}</p></div>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-900 bg-[#26cc94] shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"><Icon /></div>
    </div>
  );
}

export default Home;
