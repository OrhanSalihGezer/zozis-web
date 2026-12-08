import { Link } from "react-router-dom";
import { FaDownload } from "react-icons/fa";
import { t } from "../i18n";

function AppDownloadLink({ compact = false }) {
  return (
    <Link
      to="/download"
      className={`inline-flex items-center justify-center gap-2 rounded-xl border-3 border-slate-900 bg-white font-black shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition hover:-translate-y-0.5 hover:bg-sky-100 ${compact ? "px-4 py-2 text-xs" : "px-5 py-3 text-sm"}`}
    >
      <FaDownload />
      {compact ? t("home.downloadCompact") : t("home.download")}
    </Link>
  );
}

export default AppDownloadLink;
