
'use client';
import { FormEvent, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Suggestion = {
  id: number;
  display_name: string;
  message: string;
  created_at: string;
  status: string;
};

export default function Admin() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [items, setItems] = useState<Suggestion[]>([]);
  const [music, setMusic] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    if (!supabase) return;

    const { data: auth } = await supabase.auth.getSession();
    setSession(auth.session);

    if (!auth.session) return;

    const { data: admin } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', auth.session.user.id)
      .maybeSingle();

    if (!admin) {
      await supabase.auth.signOut();
      setSession(null);
      setNotice('الحساب ده مش مضاف كأدمن في قاعدة البيانات.');
      return;
    }

    const [{ data: rows }, { data: settings }] = await Promise.all([
      supabase.from('suggestions').select('*').order('created_at', { ascending: false }),
      supabase.from('event_settings').select('*').eq('id', 1).maybeSingle()
    ]);

    setItems(rows || []);
    setMusic(settings?.music_url || '');
    setEnabled(settings?.music_enabled ?? true);
  }

  useEffect(() => {
    load();
  }, []);

  async function login(e: FormEvent) {
    e.preventDefault();
    setNotice('');

    if (!supabase) {
      setNotice('أضف بيانات Supabase أولًا.');
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setNotice('بيانات الدخول غير صحيحة أو الحساب غير مفعّل.');
      return;
    }

    await load();
  }

  async function saveMusic() {
    if (!supabase) return;

    setLoading(true);

    const { error } = await supabase.from('event_settings').upsert({
      id: 1,
      music_url: music.trim() || null,
      music_enabled: enabled,
      updated_at: new Date().toISOString()
    });

    setLoading(false);

    setNotice(
      error
        ? 'فشل حفظ إعدادات الموسيقى.'
        : 'تم حفظ إعدادات الموسيقى.'
    );
  }

  async function updateStatus(id: number, status: string) {
    if (!supabase) return;

    await supabase.from('suggestions').update({ status }).eq('id', id);

    setItems(old =>
      old.map(x => x.id === id ? { ...x, status } : x)
    );
  }

  async function remove(id: number) {
    if (!supabase || !confirm('متأكد إنك عايز تحذف الاقتراح؟')) return;

    await supabase.from('suggestions').delete().eq('id', id);

    setItems(old => old.filter(x => x.id !== id));
  }

  async function logout() {
    await supabase?.auth.signOut();
    setSession(null);
  }

  if (!session) {
    return (
      <main className="admin-page">
        <a href="/" className="back-link">← العودة للموقع</a>

        <form className="login-card" onSubmit={login}>
          <div className="admin-icon">✦</div>
          <h1>لوحة تحكم الأدمن</h1>
          <p>سجّل دخولك لمراجعة اقتراحات الحفلة</p>

          <label>
            البريد الإلكتروني
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            كلمة المرور
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </label>

          <button className="submit-btn">تسجيل الدخول</button>

          {notice && <p className="error">{notice}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-wrap">
        <header className="admin-header">
          <div>
            <a href="/" className="back-link">← عرض الموقع</a>
            <h1>لوحة التحكم ✦</h1>
            <p>إدارة اقتراحات Christmas Night</p>
          </div>

          <button className="logout-btn" onClick={logout}>
            تسجيل الخروج
          </button>
        </header>

        <section className="admin-panel">
          <h2>🎵 موسيقى دخول الموقع</h2>
          <p>
            ضع رابطًا مباشرًا لملف صوتي MP3 أو WAV.
            المتصفح قد يمنع التشغيل التلقائي، لذلك يظهر زر الظرف كبديل.
          </p>

          <label>
            رابط الأغنية
            <input
              type="url"
              dir="ltr"
              value={music}
              onChange={e => setMusic(e.target.value)}
              placeholder="https://example.com/song.mp3"
            />
          </label>

          <label className="check-label">
            <input
              type="checkbox"
              checked={enabled}
              onChange={e => setEnabled(e.target.checked)}
            />
            تفعيل الموسيقى في الصفحة الرئيسية
          </label>

          <button
            className="submit-btn"
            onClick={saveMusic}
            disabled={loading}
          >
            {loading ? 'جاري الحفظ...' : 'حفظ إعدادات الموسيقى'}
          </button>

          {notice && <p className="success">{notice}</p>}
        </section>

        <section className="admin-panel">
          <div className="suggestions-title">
            <div>
              <h2>📬 اقتراحات الجمهور</h2>
              <p>{items.length} مشاركة</p>
            </div>
          </div>

          {items.length === 0 ? (
            <p className="empty">لسه مفيش اقتراحات.</p>
          ) : (
            items.map(item => (
              <article className="suggestion-card" key={item.id}>
                <div className="suggestion-meta">
                  <strong>{item.display_name || 'مجهول'}</strong>
                  <time>
                    {new Date(item.created_at).toLocaleString('ar-EG')}
                  </time>
                </div>

                <p>{item.message}</p>

                <div className="card-actions">
                  <select
                    value={item.status}
                    onChange={e => updateStatus(item.id, e.target.value)}
                  >
                    <option value="new">جديد</option>
                    <option value="reviewed">تمت المراجعة</option>
                    <option value="selected">مختار للحفلة</option>
                  </select>

                  <button
                    className="delete-btn"
                    onClick={() => remove(item.id)}
                  >
                    حذف
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
