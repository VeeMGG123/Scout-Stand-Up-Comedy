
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

function parseAnswers(message: string) {
  if (!message) return [];

  const blocks = message.split(/\n\n(?=\d+\.\s)/);

  return blocks.map((block, index) => {
    const firstNewLine = block.indexOf('\n');

    if (firstNewLine === -1) {
      return {
        number: index + 1,
        question: `السؤال ${index + 1}`,
        answer: block
      };
    }

    const heading = block.slice(0, firstNewLine);
    const answer = block.slice(firstNewLine + 1);
    const match = heading.match(/^(\d+)\.\s*(.*)$/);

    return {
      number: match ? Number(match[1]) : index + 1,
      question: match ? match[2] : heading,
      answer
    };
  });
}

export default function Admin() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [items, setItems] = useState<Suggestion[]>([]);
  const [music, setMusic] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  async function load() {
    if (!supabase) return;

    const { data: auth, error: authError } =
      await supabase.auth.getSession();

    if (authError) {
      setNotice('حصل خطأ أثناء التحقق من تسجيل الدخول.');
      return;
    }

    setSession(auth.session);

    if (!auth.session) return;

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', auth.session.user.id)
      .maybeSingle();

    if (adminError || !admin) {
      await supabase.auth.signOut();
      setSession(null);
      setNotice('الحساب ده مش مضاف كأدمن في قاعدة البيانات.');
      return;
    }

    const [suggestionsResult, settingsResult] = await Promise.all([
      supabase
        .from('suggestions')
        .select('*')
        .order('created_at', { ascending: false }),

      supabase
        .from('event_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle()
    ]);

    if (suggestionsResult.error) {
      setNotice('خطأ في تحميل المشاركات: ' + suggestionsResult.error.message);
      return;
    }

    setItems(suggestionsResult.data || []);

    if (settingsResult.error) {
      console.error(settingsResult.error);
    }

    setMusic(settingsResult.data?.music_url || '');
    setEnabled(settingsResult.data?.music_enabled ?? true);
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
        ? 'فشل حفظ إعدادات الموسيقى: ' + error.message
        : 'تم حفظ إعدادات الموسيقى.'
    );
  }

  async function updateStatus(id: number, status: string) {
    if (!supabase) return;

    const { error } = await supabase
      .from('suggestions')
      .update({ status })
      .eq('id', id);

    if (error) {
      setNotice('فشل تحديث حالة المشاركة: ' + error.message);
      return;
    }

    setItems(old =>
      old.map(x => x.id === id ? { ...x, status } : x)
    );
  }

  async function remove(id: number) {
    if (!supabase || !confirm('متأكد إنك عايز تحذف الاقتراح؟')) {
      return;
    }

    const { error } = await supabase
      .from('suggestions')
      .delete()
      .eq('id', id);

    if (error) {
      setNotice('فشل حذف المشاركة: ' + error.message);
      return;
    }

    setItems(old => old.filter(x => x.id !== id));
  }

  async function logout() {
    await supabase?.auth.signOut();
    setSession(null);
    setItems([]);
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

        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          position: 'relative',
          marginBottom: '20px'
        }}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: '#8b1e2d',
              color: '#fff',
              border: '1px solid #c9a45c',
              borderRadius: '10px',
              padding: '11px 17px',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: 'bold'
            }}
          >
            ☰ القائمة {menuOpen ? '✕' : ''}
          </button>

          {menuOpen && (
            <nav style={{
              position: 'absolute',
              top: '50px',
              right: 0,
              zIndex: 50,
              width: '220px',
              padding: '10px',
              background: '#241416',
              border: '1px solid #c9a45c',
              borderRadius: '12px',
              boxShadow: '0 10px 30px #0008'
            }}>
              <a
                href="/admin"
                style={{
                  display: 'block',
                  padding: '13px',
                  color: '#fff',
                  textDecoration: 'none',
                  borderRadius: '8px'
                }}
              >
                🏠 الصفحة الرئيسية
              </a>

              <a
                href="/admin/participants"
                style={{
                  display: 'block',
                  padding: '13px',
                  color: '#fff',
                  textDecoration: 'none',
                  borderRadius: '8px'
                }}
              >
                ⭐ اختيارات الحفلة
              </a>
            </nav>
          )}
        </div>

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

        {notice && <p className="error">{notice}</p>}

        <section className="admin-panel">
          <h2>🎵 موسيقى دخول الموقع</h2>

          <p>
            ضع رابطًا مباشرًا لملف صوتي MP3 أو WAV.
            المتصفح قد يمنع التشغيل التلقائي.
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
        </section>

        <section className="admin-panel">
          <div className="suggestions-title">
            <div>
              <h2>📬 اقتراحات الجمهور</h2>
              <p>{items.length} مشاركة</p>
            </div>

            <button className="submit-btn" onClick={load}>
              تحديث المشاركات ↻
            </button>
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

                <div className="answers-list">
                  {parseAnswers(item.message).map((answer, index) => (
                    <div className="admin-answer-card" key={index}>
                      <h3>
                        <span>{answer.number}</span>
                        {answer.question}
                      </h3>

                      <p>{answer.answer || 'لم تتم الإجابة.'}</p>
                    </div>
                  ))}
                </div>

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

      <style jsx>{`
        .answers-list {
          display: grid;
          gap: 12px;
          margin: 20px 0;
        }

        .admin-answer-card {
          background: #1d1214;
          border: 1px solid #59403a;
          border-right: 3px solid #c9a45c;
          border-radius: 10px;
          padding: 15px;
          text-align: right;
        }

        .admin-answer-card h3 {
          color: #e2c17d;
          font-size: 15px;
          font-weight: 800;
          line-height: 1.8;
          margin: 0 0 10px;
        }

        .admin-answer-card h3 span {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 25px;
          height: 25px;
          border-radius: 50%;
          background: #8b1e2d;
          color: white;
          margin-left: 9px;
          font-size: 12px;
        }

        .admin-answer-card p {
          color: #fff9ee;
          font-size: 15px;
          line-height: 1.9;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          margin: 0;
        }
      `}</style>
    </main>
  );
}
