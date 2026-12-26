
'use client';

import { FormEvent, useEffect, useState } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

type Settings = {
  music_url: string | null;
  music_enabled: boolean;
};

function getYouTubeId(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace('www.', '');

    if (host === 'youtu.be') {
      return parsed.pathname.split('/')[1] || null;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com'
    ) {
      if (parsed.pathname === '/watch') {
        return parsed.searchParams.get('v');
      }

      const parts = parsed.pathname.split('/');

      if (
        ['embed', 'shorts', 'live'].includes(parts[1])
      ) {
        return parts[2] || null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export default function Home() {
  const [text, setText] = useState('');
  const [name, setName] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const [settings, setSettings] = useState<Settings>({
    music_url: null,
    music_enabled: false
  });

  const [musicStarted, setMusicStarted] = useState(false);
  const [musicError, setMusicError] = useState('');

  const videoId = settings.music_url
    ? getYouTubeId(settings.music_url)
    : null;

  useEffect(() => {
    let alive = true;

    async function loadSettings() {
      if (!supabase) return;

      const { data, error } = await supabase
        .from('event_settings')
        .select('music_url,music_enabled')
        .eq('id', 1)
        .maybeSingle();

      if (!alive) return;

      if (error) {
        console.error('Music settings error:', error);
        return;
      }

      if (data) {
        setSettings(data);
      }
    }

    loadSettings();

    return () => {
      alive = false;
    };
  }, []);

  function startMusic() {
    if (!videoId) {
      setMusicError('رابط YouTube غير صحيح. راجع الرابط من لوحة الأدمن.');
      return;
    }

    setMusicError('');
    setMusicStarted(true);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();

    setError('');
    setSent(false);

    if (!supabase) {
      setError('الموقع غير مربوط بقاعدة البيانات بعد.');
      return;
    }

    if (text.trim().length < 3) {
      setError('اكتب اقتراحك بشكل أوضح شوية.');
      return;
    }

    const { error } = await supabase
      .from('suggestions')
      .insert({
        display_name: name.trim() || 'مجهول',
        message: text.trim()
      });

    if (error) {
      console.error('Submit error:', error);
      setError('حصلت مشكلة أثناء الإرسال. حاول مرة تانية.');
    } else {
      setSent(true);
      setText('');
      setName('');
    }
  }

  return (
    <main className="event-page">

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="event-header">
        <a href="/" className="brand">
          <div className="brand-logo">
            <Image
              src="/scout-logo.png"
              alt="Saint George Scout Logo"
              width={120}
              height={120}
              priority
            />
          </div>

          <div className="brand-info">
            <strong>SaintGeorgeScout</strong>
            <span>CHRISTMAS CELEBRATION</span>
          </div>
        </a>

        <a href="/admin" className="admin-button">
          <span>✦</span>
          Admin
        </a>
      </header>

      <section className="hero-section">

        <div className="hero-top-label">
          <span className="line" />
          THE BIG CHRISTMAS EVENT
          <span className="line" />
        </div>

        <div className="hero-title">
          <p className="present-label">SAINT GEORGE SCOUT PRESENTS</p>

          <h1>
            CHRISTMAS
            <span>NIGHT</span>
          </h1>

          <div className="title-decoration">
            <span />
            ✦
            <span />
          </div>

          <div className="comedy-label">
            <span>★</span>
            STAND UP COMEDY
            <span>★</span>
          </div>
        </div>

        <p className="hero-description">
          ليلة مختلفة، ضحك من القلب،
          <br />
          ومواقف هتفضل فاكرها!
        </p>

        <div className="event-date">
          <div className="date-side">
            <span>THURSDAY</span>
            <strong>ONE NIGHT</strong>
          </div>

          <div className="date-main">
            <span>THE BIG NIGHT</span>
            <strong>31/12/2026</strong>
            <span>DECEMBER · 2026</span>
          </div>

          <div className="date-side">
            <span>SCOUT</span>
            <strong>EDITION</strong>
          </div>
        </div>

        <div className="hero-bottom">
          <span>LAUGH</span>
          <i>✦</i>
          <span>SHARE</span>
          <i>✦</i>
          <span>ENJOY</span>
        </div>

      </section>

      {settings.music_enabled && settings.music_url && (
        <section className="music-section">

          <div className="music-icon">♫</div>

          <div className="music-content">
            <span className="small-label">CHRISTMAS SOUNDTRACK</span>
            <h2>الموسيقى بدأت؟</h2>
            <p>
              شغّل موسيقى الحفلة واستمتع بالأجواء.
            </p>
          </div>

          <button
            className={`music-button ${musicStarted ? 'active' : ''}`}
            onClick={startMusic}
          >
            {musicStarted ? 'تم فتح المشغل ✓' : 'شغّل الموسيقى ♫'}
          </button>

          {musicStarted && videoId && (
            <div className="youtube-player">
              <iframe
                key={videoId}
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&loop=1&playlist=${encodeURIComponent(videoId)}&rel=0`}
                title="Christmas Night Music"
                allow="autoplay; encrypted-media; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          )}

          {musicError && (
            <p className="music-error">{musicError}</p>
          )}

        </section>
      )}

      <section className="invitation-section">

        <div className="invitation-heading">
          <span className="heading-icon">🎤</span>

          <div>
            <span className="small-label">YOUR MOMENT ON STAGE</span>
            <h2>الميكروفون ليك!</h2>
            <p>
              عندك فكرة؟ موقف مضحك؟ سؤال غريب؟
              شاركنا وخليها مفاجأة في الحفلة.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="suggestion-form">

          <label>
            اسمك
            <span className="optional">اختياري</span>

            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="اكتب اسمك أو سيبه مجهول"
              maxLength={60}
            />
          </label>

          <label>
            اقتراحك أو الموقف اللي عايز تشاركه

            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="احكيلنا الموقف... يمكن يكون نجم فقرة الـ Stand-Up!"
              rows={5}
              maxLength={1500}
              required
            />
          </label>

          <div className="form-bottom">
            <span className="counter">
              {text.length} / 1500
            </span>

            <button
              className="send-button"
              type="submit"
            >
              ابعت مشاركتك
              <span>✦</span>
            </button>
          </div>

          {sent && (
            <div className="success-message">
              <span>✓</span>
              وصل اقتراحك! شكرًا لمشاركتك ❤️
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

        </form>

        <div className="privacy-message">
          <span>🔒</span>
          مشاركتك سرية، وفريق تنظيم الحفلة فقط يقدر يشوفها.
        </div>

      </section>

      <footer className="event-footer">
        <div className="footer-star">✦</div>

        <strong>SaintGeorgeScout</strong>

        <p>MADE FOR A NIGHT TO REMEMBER</p>

        <span>CHRISTMAS NIGHT · STAND UP COMEDY</span>

        <div className="footer-date">31 / 12 / 2026</div>
      </footer>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #100d0c;
        }

        .event-page {
          min-height: 100vh;
          overflow: hidden;
          position: relative;
          color: #fff8eb;
          background:
            radial-gradient(ellipse at 50% 20%, #542019 0%, transparent 48%),
            linear-gradient(150deg, #17100e, #100d0c 60%, #21100e);
          font-family: Arial, sans-serif;
          padding: 0 22px;
        }

        .ambient {
          position: absolute;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: .13;
          pointer-events: none;
        }

        .ambient-one {
          background: #d9a441;
          top: 200px;
          left: -180px;
        }

        .ambient-two {
          background: #b52b25;
          right: -180px;
          top: 650px;
        }

        .event-header,
        .hero-section,
        .music-section,
        .invitation-section,
        .event-footer {
          position: relative;
          z-index: 1;
          max-width: 1000px;
          margin-left: auto;
          margin-right: auto;
        }

        .event-header {
          min-height: 112px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #ffffff17;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 16px;
          color: inherit;
          text-decoration: none;
        }

        .brand-logo {
          width: 88px;
          height: 88px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;
          border-radius: 18px;
          padding: 7px;
          box-shadow: 0 0 30px #d8a44122;
        }

        .brand-logo img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .brand-info strong {
          display: block;
          font-size: 18px;
          letter-spacing: 1px;
        }

        .brand-info span {
          display: block;
          margin-top: 6px;
          color: #c9a76b;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .admin-button {
          text-decoration: none;
          color: #e9d5ad;
          border: 1px solid #b88b4b66;
          border-radius: 30px;
          padding: 11px 19px;
          font-size: 12px;
          transition: .2s;
        }

        .admin-button:hover {
          background: #a82b24;
          border-color: #a82b24;
        }

        .admin-button span {
          margin-right: 7px;
          color: #d9ad62;
        }

        .hero-section {
          text-align: center;
          padding: 85px 0 55px;
        }

        .hero-top-label {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          color: #d8b16e;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .line {
          width: 38px;
          height: 1px;
          background: #b88b4b;
        }

        .hero-title {
          margin-top: 38px;
        }

        .present-label {
          color: #c7a66e;
          font-size: 10px;
          letter-spacing: 5px;
          margin-bottom: 20px;
        }

        .hero-title h1 {
          margin: 0;
          font-size: clamp(58px, 11vw, 112px);
          line-height: .83;
          font-weight: 1000;
          letter-spacing: -5px;
          color: #fff6e6;
          text-shadow: 0 8px 40px #0008;
        }

        .hero-title h1 span {
          display: block;
          margin-top: 17px;
          color: #b93228;
          text-shadow: 0 5px 30px #a72d2533;
        }

        .title-decoration {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          margin: 30px 0 22px;
          color: #d5ad68;
          font-size: 23px;
        }

        .title-decoration span {
          width: 75px;
          height: 1px;
          background: linear-gradient(90deg, transparent, #c49a56);
        }

        .title-decoration span:last-child {
          transform: rotate(180deg);
        }

        .comedy-label {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          padding: 13px 27px;
          border: 1px solid #c99d59;
          color: #e8c27f;
          font-size: clamp(14px, 3vw, 20px);
          font-weight: 900;
          letter-spacing: 4px;
          transform: skew(-5deg);
          background: #c59b4910;
        }

        .comedy-label span {
          font-size: 12px;
        }

        .hero-description {
          margin: 35px auto;
          color: #d5c6b2;
          font-size: 16px;
          line-height: 2;
        }

        .event-date {
          max-width: 540px;
          margin: 40px auto 0;
          padding: 23px 18px;
          display: flex;
          align-items: center;
          justify-content: space-around;
          gap: 12px;
          border: 1px solid #c59a55;
          background: linear-gradient(120deg, #ffffff08, #c49a5512);
          box-shadow: 0 15px 60px #0004;
          border-radius: 5px;
        }

        .date-main {
          flex: 1;
        }

        .date-main strong {
          display: block;
          font-size: clamp(24px, 5vw, 40px);
          color: #f1d49b;
          letter-spacing: 2px;
          margin: 8px 0;
          white-space: nowrap;
        }

        .date-main span,
        .date-side span {
          display: block;
          color: #c49a60;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .date-side {
          min-width: 65px;
        }

        .date-side strong {
          display: block;
          font-size: 10px;
          margin-top: 7px;
          letter-spacing: 1px;
        }

        .hero-bottom {
          margin-top: 40px;
          display: flex;
          justify-content: center;
          gap: 18px;
          color: #c6a36a;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .hero-bottom i {
          font-style: normal;
          color: #a52b24;
        }

        .music-section {
          display: flex;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
          padding: 25px;
          border: 1px solid #b88b4b55;
          background: #ffffff08;
          border-radius: 12px;
          margin-bottom: 75px;
        }

        .music-icon {
          width: 55px;
          height: 55px;
          flex-shrink: 0;
          border-radius: 50%;
          display: grid;
          place-items: center;
          color: #e5c17e;
          background: #b42e2728;
          border: 1px solid #b88b4b66;
          font-size: 25px;
        }

        .music-content {
          flex: 1;
        }

        .small-label {
          color: #c7a267;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .music-content h2 {
          margin: 7px 0;
          font-size: 20px;
        }

        .music-content p {
          margin: 0;
          color: #b8aa9a;
          font-size: 12px;
        }

        .music-button {
          border: none;
          padding: 13px 22px;
          border-radius: 30px;
          background: #b52f27;
          color: white;
          font-weight: bold;
          cursor: pointer;
        }

        .music-button:hover {
          background: #d14439;
        }

        .music-button.active {
          background: #75572e;
        }

        .youtube-player {
          width: 100%;
          display: flex;
          justify-content: center;
          padding-top: 15px;
        }

        .youtube-player iframe {
          width: min(100%, 420px);
          aspect-ratio: 16 / 9;
          height: auto;
          border: 1px solid #b88b4b66;
          border-radius: 10px;
          background: #000;
        }

        .music-error {
          width: 100%;
          color: #ff9b8f;
          font-size: 13px;
        }

        .invitation-section {
          max-width: 720px;
          padding: 35px;
          margin-bottom: 90px;
          border: 1px solid #ffffff20;
          border-radius: 15px;
          background: linear-gradient(145deg, #ffffff0b, #ffffff04);
          box-shadow: 0 25px 80px #0005;
        }

        .invitation-heading {
          display: flex;
          gap: 18px;
          align-items: flex-start;
          margin-bottom: 30px;
        }

        .heading-icon {
          width: 55px;
          height: 55px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #a52d2530;
          font-size: 27px;
          flex-shrink: 0;
        }

        .invitation-heading h2 {
          font-size: 26px;
          margin: 8px 0;
        }

        .invitation-heading p {
          color: #bdb0a1;
          font-size: 13px;
          line-height: 1.8;
          margin: 0;
        }

        .suggestion-form label {
          display: block;
          margin-bottom: 22px;
          color: #e8d8bf;
          font-size: 13px;
          font-weight: bold;
        }

        .optional {
          color: #bba078;
          font-weight: normal;
          margin-right: 7px;
        }

        .suggestion-form input,
        .suggestion-form textarea {
          display: block;
          width: 100%;
          margin-top: 10px;
          padding: 15px;
          background: #0d0b0a;
          border: 1px solid #ffffff20;
          border-radius: 8px;
          outline: none;
          color: white;
          font: inherit;
          font-size: 13px;
          transition: .2s;
        }

        .suggestion-form input:focus,
        .suggestion-form textarea:focus {
          border-color: #c29a5b;
          box-shadow: 0 0 0 3px #c29a5b18;
        }

        .suggestion-form textarea {
          resize: vertical;
          min-height: 140px;
        }

        .suggestion-form input::placeholder,
        .suggestion-form textarea::placeholder {
          color: #786f66;
        }

        .form-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .counter {
          color: #a99a88;
          font-size: 11px;
        }

        .send-button {
          padding: 14px 25px;
          border: none;
          border-radius: 7px;
          background: linear-gradient(120deg, #a92722, #d04537);
          color: white;
          font-weight: bold;
          cursor: pointer;
          transition: .2s;
        }

        .send-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px #a9272244;
        }

        .send-button span {
          margin-left: 12px;
          color: #f4d18d;
        }

        .success-message,
        .error-message {
          padding: 14px;
          margin-top: 18px;
          border-radius: 7px;
          font-size: 13px;
        }

        .success-message {
          color: #b9e6c1;
          background: #32774420;
          border: 1px solid #32774455;
        }

        .success-message span {
          margin-right: 8px;
        }

        .error-message {
          color: #ffaaa0;
          background: #a52d2520;
        }

        .privacy-message {
          margin-top: 25px;
          padding-top: 20px;
          border-top: 1px solid #ffffff15;
          color: #a99d8f;
          font-size: 11px;
          line-height: 1.8;
        }

        .privacy-message span {
          margin-right: 6px;
        }

        .event-footer {
          text-align: center;
          padding: 35px 0 45px;
          border-top: 1px solid #ffffff18;
        }

        .footer-star {
          color: #d2a65e;
          font-size: 25px;
          margin-bottom: 12px;
        }

        .event-footer strong {
          font-size: 18px;
          letter-spacing: 2px;
        }

        .event-footer p {
          color: #c4a16a;
          font-size: 9px;
          letter-spacing: 3px;
          margin: 12px 0;
        }

        .event-footer > span {
          color: #918476;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .footer-date {
          color: #e3c58d;
          margin-top: 18px;
          font-size: 13px;
          letter-spacing: 4px;
        }

        @media (max-width: 600px) {
          .event-page {
            padding: 0 15px;
          }

          .event-header {
            min-height: 90px;
          }

          .brand {
            gap: 10px;
          }

          .brand-logo {
            width: 65px;
            height: 65px;
            border-radius: 12px;
          }

          .brand-info strong {
            font-size: 13px;
          }

          .brand-info span {
            font-size: 7px;
            letter-spacing: 1px;
          }

          .admin-button {
            padding: 9px 12px;
            font-size: 10px;
          }

          .hero-section {
            padding: 65px 0 40px;
          }

          .hero-title h1 {
            letter-spacing: -3px;
          }

          .present-label {
            letter-spacing: 3px;
            font-size: 8px;
          }

          .comedy-label {
            padding: 11px 15px;
            letter-spacing: 2px;
          }

          .hero-description {
            font-size: 14px;
          }

          .event-date {
            padding: 18px 8px;
            gap: 5px;
          }

          .date-main strong {
            font-size: 25px;
            letter-spacing: 0;
          }

          .date-side {
            min-width: 45px;
          }

          .date-side span {
            font-size: 7px;
          }

          .date-side strong {
            font-size: 8px;
          }

          .music-section {
            padding: 18px;
            gap: 13px;
          }

          .music-content h2 {
            font-size: 17px;
          }

          .music-button {
            width: 100%;
          }

          .invitation-section {
            padding: 23px 17px;
          }

          .invitation-heading h2 {
            font-size: 21px;
          }

          .form-bottom {
            align-items: stretch;
          }

          .send-button {
            flex: 1;
          }
        }
      `}</style>

    </main>
  );
}
