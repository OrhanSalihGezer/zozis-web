import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../services/firebase";
import { FaRoute, FaSignInAlt, FaUserPlus, FaBars, FaTimes, FaSignOutAlt } from "react-icons/fa";
import { t } from "../../i18n";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => onAuthStateChanged(auth, (user) => setIsLoggedIn(Boolean(user))), []);
  const logout = async () => { await signOut(auth); localStorage.removeItem("zozis_user"); setIsOpen(false); navigate("/"); };
  const noteLink = <Link to="/notes-path" onClick={() => setIsOpen(false)} className={`flex items-center gap-2 font-bold px-4 py-2 rounded-xl border-2 transition-all ${location.pathname === "/notes-path" ? "bg-emerald-400 border-slate-900 text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]" : "border-transparent text-slate-800 hover:border-slate-900 hover:bg-emerald-300"}`}><FaRoute className="text-emerald-900" />{t("nav.notes")}</Link>;

  return <header className="sticky top-0 z-50 bg-emerald-200 border-b-4 border-slate-900 px-4 py-3"><div className="max-w-6xl mx-auto flex items-center justify-between">
    <Link to="/"><img src="/logo.jpeg" alt="Zozis" className="h-15 w-15 object-contain" /></Link>
    <nav className="hidden md:flex items-center gap-4">{noteLink}{isLoggedIn ? <button onClick={logout} className="flex items-center gap-2 bg-white text-slate-900 font-bold px-4 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"><FaSignOutAlt />{t("nav.logout")}</button> : <><Link to="/login" className="flex items-center gap-2 font-bold text-slate-800 hover:text-emerald-950 px-3 py-2"><FaSignInAlt />{t("nav.login")}</Link><Link to="/register" className="flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-slate-900 font-bold px-5 py-2.5 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"><FaUserPlus />{t("nav.register")}</Link></>}</nav>
    <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2 text-2xl text-slate-900 border-2 border-slate-900 rounded-lg bg-emerald-300 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">{isOpen ? <FaTimes /> : <FaBars />}</button>
  </div>{isOpen && <div className="md:hidden mt-3 pt-4 pb-2 border-t-2 border-slate-900 flex flex-col gap-3 bg-emerald-100 rounded-b-2xl p-4">{noteLink}{isLoggedIn ? <button onClick={logout} className="flex items-center justify-center gap-2 font-bold text-slate-900 bg-white p-3 rounded-xl border-2 border-slate-900"><FaSignOutAlt />{t("nav.logout")}</button> : <><Link to="/login" onClick={() => setIsOpen(false)} className="flex items-center gap-3 font-bold text-slate-900 bg-white p-3 rounded-xl border-2 border-slate-900"><FaSignInAlt />{t("nav.login")}</Link><Link to="/register" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 bg-emerald-400 text-slate-900 font-bold p-3 rounded-xl border-2 border-slate-900"><FaUserPlus />{t("nav.register")}</Link></>}</div>}</header>;
};

export default Navbar;
