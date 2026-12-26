"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export default function HomePage() {
  const [name, setName] = useState("");
  const [idea, setIdea] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [website, setWebsite] = useState(""); // honeypot field for basic bot filtering

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    if (website) return;
    const cleanIdea = idea.trim();
    const cleanName = name.trim();
    if (cleanIdea.length < 5) {
      setMessage({ type: "error", text: "اكتب اقتراحك في 5 حروف على الأقل." });
      return;
    }
    if (cleanIdea.length > 1200 || cleanName.length > 60) {
      setMessage({ type: "error", text: "الرسالة طويلة جدًا، اختصرها وحاول مرة تانية." });
      return;
    }
    if (!supabase) {
      setMessage({ type: "error", text: "الموقع لسه مش متوصل بقاعدة البيانات. جرّب لاحقًا." });
      return;
    }
    setSending(true);
    const { error } = await supabase.from("comedy_suggestions").insert({
      display_name: cleanName || null,
      suggestion: cleanIdea,
    });
    setSending(false);
    if (error) {
      setMessage({ type: "error", text: "حصلت مشكلة أثناء الإرسال. حاول مرة تانية." });
      return;
    }
    setName("");
    setIdea("");
    setMessage({ type: "success", text: "وصل اقتراحك بنجاح! شكرًا لمشاركتك 🎤" });
  }

  return (
    <main className="site-shell">
      <div className="snow snow-one">✦</div><div className="snow snow-two">❄</div><div className="snow snow-three">✧</div>
      <header className="topbar"><span className="topbar-star">✦</span><span>الكشافة تقدم</span><span className="topbar-star">✦</span></header>
      <section className="hero">
        <div className="logo-frame"><Image src="/scout-logo.png" alt="شعار الكشافة" width={300} height={300} priority /></div>
        <p className="eyebrow">CHRISTMAS NIGHT · 2026</p>
        <h1>إنت صاحب الإفيه! <span>🎤</span></h1>
        <p className="intro">عندك موقف مضحك؟ فكرة غريبة؟ أو موضوع نفسك تسمع عنه على المسرح؟<br />اكتبهولنا وممكن يكون جزء من فقرة الستاند أب كوميدي في حفلتنا!</p>
        <div className="date-pill"><span>📅</span> الخميس 31 / 12 / 2026</div>
      </section>

      <section className="form-card" aria-labelledby="form-title">
        <div className="card-heading"><span className="mic-icon">🎙️</span><div><h2 id="form-title">ابعت اقتراحك</h2><p>مشاركتك هتوصل لفريق التنظيم فقط.</p></div></div>
        {!isSupabaseConfigured && <div className="notice notice-warning">الموقع في وضع التجربة. يلزم إضافة بيانات Supabase قبل استقبال المشاركات.</div>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="name">اسمك <span className="optional">(اختياري)</span></label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="تحب نناديك بإيه؟" />
          <label htmlFor="idea">اكتب الفكرة أو الموقف <span className="required">*</span></label>
          <textarea id="idea" value={idea} onChange={(e) => setIdea(e.target.value)} maxLength={1200} minLength={5} required rows={5} placeholder="احكيلنا... وإحنا علينا الباقي 😄" />
          <div className="field-hint">بلاش تكتب بيانات شخصية أو معلومات خاصة عن أي حد.</div>
          <div className="trap-field" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
          <button className="submit-button" type="submit" disabled={sending || !isSupabaseConfigured}>{sending ? "جاري الإرسال..." : "ابعت الاقتراح 🚀"}</button>
          {message && <p role="status" className={`form-message ${message.type}`}>{message.text}</p>}
        </form>
        <div className="privacy-note"><span>🔒</span> اقتراحك خاص، ومش هيظهر للناس. الأدمن وفريق التنظيم المصرّح لهم فقط يقدروا يشوفوه.</div>
      </section>
      <footer><span>صُنع بحب ❤️ لليلة كريسماس مميزة</span><span className="footer-sparkle">✦ ✧ ✦</span><a href="/admin">دخول الأدمن</a></footer>
    </main>
  );
}
