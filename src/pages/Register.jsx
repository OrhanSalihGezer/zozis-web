import { useState } from "react";
import { Link } from "react-router-dom";
import { createUserWithEmailAndPassword, sendEmailVerification, signOut, updateProfile } from "firebase/auth";
import { auth } from "../services/firebase";

const Register = () => {
  const [formData, setFormData] = useState({ fullName: "", email: "", password: "", confirmPassword: "", usagePurpose: "student", acceptedTerms: false });
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = ({ target }) => {
    const { name, value, type, checked } = target;
    setFormData((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (formData.password !== formData.confirmPassword) return setError("Şifreler eşleşmiyor.");
    setIsSubmitting(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      await updateProfile(credential.user, { displayName: formData.fullName });
      await sendEmailVerification(credential.user);
      await signOut(auth);
      localStorage.setItem("zozis_user", JSON.stringify({ fullName: formData.fullName, email: formData.email, plan: "free" }));
      setSuccessMessage("Doğrulama bağlantısı e-posta adresine gönderildi. Bağlantıya tıkladıktan sonra giriş yap.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return <div className="min-h-screen bg-[#a3e6cd] flex items-center justify-center px-4 py-12 font-sans">
    <div className="w-full max-w-md bg-[#c1f0df] border-4 border-slate-900 rounded-3xl p-6 sm:p-8 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)]">
      <div className="text-center mb-6"><h2 className="text-2xl font-black text-slate-900 tracking-tight">ZOZIS&apos;e Kayıt Ol</h2><p className="text-xs font-bold text-slate-700 mt-1">Notlarını düzenlemeye ve saklamaya başla.</p></div>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p role="alert" className="rounded-xl border-2 border-red-800 bg-red-100 p-3 text-xs font-bold text-red-900">{error}</p>}
        {successMessage && <p role="status" className="rounded-xl border-2 border-emerald-800 bg-emerald-100 p-3 text-xs font-bold text-emerald-950">{successMessage} <Link to="/login" className="underline">Giriş yap</Link></p>}
        <Field label="Ad Soyad" name="fullName" value={formData.fullName} onChange={handleChange} placeholder="Adınız Soyadınız" />
        <Field label="E-posta Adresi" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="ornek@email.com" />
        <Field label="Şifre" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="En az 6 karakter" minLength="6" />
        <Field label="Şifre Tekrarı" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} placeholder="Şifrenizi tekrar yazın" minLength="6" />
        <div><label className="block text-[11px] font-black tracking-wider text-slate-800 uppercase mb-1">Kullanım Amacı</label><select name="usagePurpose" value={formData.usagePurpose} onChange={handleChange} className="w-full bg-white border-3 border-slate-900 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-900 focus:outline-none shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"><option value="student">Ders / Okul Notları</option><option value="developer">Yazılım / Kod Notları</option><option value="personal">Kişisel Günlük ve Notlar</option></select></div>
        <label className="flex items-center gap-2 pt-1 text-xs font-bold text-slate-800 cursor-pointer"><input type="checkbox" name="acceptedTerms" checked={formData.acceptedTerms} onChange={handleChange} required className="w-4 h-4 accent-[#26cc94]" />Kullanım şartlarını kabul ediyorum.</label>
        <button disabled={isSubmitting || Boolean(successMessage)} type="submit" className="w-full py-3 px-4 bg-[#26cc94] disabled:opacity-60 hover:bg-[#1eb883] text-slate-900 font-black text-xs rounded-xl border-3 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">{isSubmitting ? "Hesap oluşturuluyor..." : "Hesap Oluştur"}</button>
      </form>
      <p className="text-center mt-6 pt-4 border-t-2 border-slate-900/20 text-xs font-bold text-slate-800">Zaten hesabın var mı? <Link to="/login" className="font-black text-slate-900 underline">Giriş Yap</Link></p>
    </div>
  </div>;
};

function Field({ label, name, type = "text", ...props }) {
  return <div><label className="block text-[11px] font-black tracking-wider text-slate-800 uppercase mb-1">{label}</label><input type={type} name={name} required className="w-full bg-white border-3 border-slate-900 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]" {...props} /></div>;
}

export default Register;
