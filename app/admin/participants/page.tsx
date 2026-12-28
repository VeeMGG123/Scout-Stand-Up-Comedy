
'use client';

import { useEffect, useState } from 'react';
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

export default function ParticipantsPage() {
  const [items, setItems] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');

  async function load() {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data: auth, error: authError } =
      await supabase.auth.getSession();

    if (authError || !auth.session) {
      setAuthorized(false);
      setLoading(false);
      return;
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', auth.session.user.id)
      .maybeSingle();

    if (adminError || !admin) {
      setAuthorized(false);
      setLoading(false);
      return;
    }

    setAuthorized(true);

    const { data, error } = await supabase
      .from('suggestions')
      .select('*')
      .eq('status', 'selected')
      .order('created_at', { ascending: false });

    if (error) {
      setNotice('حصل خطأ أثناء تحميل الاختيارات: ' + error.message);
    } else {
      setItems(data || []);
      setNotice('');
    }

    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function removeFromEvent(id: number) {
    if (!supabase) return;

    const confirmed = confirm(
      'هل تريد إزالة المشاركة من اختيارات الحفلة؟'
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from('suggestions')
      .update({ status: 'reviewed' })
      .eq('id', id);

    if (error) {
      setNotice('فشل إزالة المشاركة: ' + error.message);
      return;
    }

    setItems(old => old.filter(item => item.id !== id));
    setNotice('تمت إزالة المشاركة من اختيارات الحفلة.');
  }

  if (loading) {
    return (
      <main className="admin-page">
        <div className="admin-wrap">
          <p className="empty">جاري تحميل اختيارات الحفلة...</p>
        </div>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="admin-page">
        <div className="admin-wrap">
          <section className="admin-panel">
            <h2>غير مسموح بالدخول</h2>
            <p>سجّل الدخول من لوحة الأدمن أولًا.</p>
            <a href="/admin" className="back-link">
              الذهاب إلى تسجيل دخول الأدمن ←
            </a>
          </section>
        </div>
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
                  textDecoration: 'none'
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
                  textDecoration: 'none'
                }}
              >
                ⭐ اختيارات الحفلة
              </a>
            </nav>
          )}
        </div>

        <header className="admin-header">
          <div>
            <a href="/admin" className="back-link">
              ← الصفحة الرئيسية
            </a>
            <h1>اختيارات الحفلة ⭐</h1>
            <p>المشاركات التي اخترتها للمشاركة في Christmas Night</p>
          </div>

          <button className="submit-btn" onClick={load}>
            تحديث ↻
          </button>
        </header>

        {notice && <p className="error">{notice}</p>}

        <section className="admin-panel">
          <div className="suggestions-title">
            <div>
              <h2>⭐ المشاركون في الحفلة</h2>
              <p>{items.length} مشاركة مختارة</p>
            </div>
          </div>

          {items.length === 0 ? (
            <p className="empty">
              لسه مفيش مشاركات مختارة للحفلة.
              ارجع للصفحة الرئيسية واختار المشاركات اللي عايزها.
            </p>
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
                  <span style={{
                    color: '#d6b66f',
                    fontWeight: 'bold'
                  }}>
                    ⭐ مختار للحفلة
                  </span>

                  <button
                    className="delete-btn"
                    onClick={() => removeFromEvent(item.id)}
                  >
                    إزالة من الاختيارات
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
