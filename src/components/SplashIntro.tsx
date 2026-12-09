"use client";

import { useEffect, useRef, useState } from "react";

export default function SplashIntro() {
  const [hidden, setHidden] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [textIn, setTextIn] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("clinicaSaezIntroSeen") === "1";
    } catch {
      seen = false;
    }

    if (seen) {
      document.body.classList.remove("intro-active");
      document.body.classList.add("hero-revealed");
      setHidden(true);
      return;
    }

    document.body.classList.add("intro-active");
    try {
      sessionStorage.setItem("clinicaSaezIntroSeen", "1");
    } catch {
      // ignore storage errors
    }

    const isMobileSplash = window.matchMedia("(max-width: 900px)").matches;
    const video = videoRef.current;
    let started = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let textTimer: ReturnType<typeof setTimeout> | null = null;

    const finishSplash = () => {
      setLeaving(true);
      document.body.classList.remove("intro-active");

      setTimeout(() => {
        document.body.classList.add("hero-revealed");
      }, 450);

      setTimeout(() => {
        setHidden(true);
        if (video) video.pause();
      }, 1550);
    };

    const startSplash = () => {
      if (started) return;
      started = true;
      setVideoReady(true);
      if (!isMobileSplash) {
        textTimer = setTimeout(() => setTextIn(true), 850);
      }
    };

    if (video) {
      const mp4Src = isMobileSplash
        ? "/imgs/inicio-9-16-v3-opt.mp4"
        : "/imgs/video-inicio-web-opt.mp4";
      const webmSrc = isMobileSplash
        ? "/imgs/inicio-9-16-v3.webm"
        : "/imgs/video-inicio-web.webm";

      video.innerHTML = "";
      const sMp4 = document.createElement("source");
      sMp4.src = mp4Src;
      sMp4.type = "video/mp4";
      const sWebm = document.createElement("source");
      sWebm.src = webmSrc;
      sWebm.type = "video/webm";

      video.appendChild(sMp4);
      video.appendChild(sWebm);
      video.load();

      if (video.readyState >= 2) {
        startSplash();
      } else {
        video.addEventListener("playing", startSplash, { once: true });
        video.addEventListener("canplay", startSplash, { once: true });
      }

      video.addEventListener(
        "ended",
        () => {
          if (fallbackTimer) clearTimeout(fallbackTimer);
          finishSplash();
        },
        { once: true }
      );

      video.addEventListener(
        "error",
        () => {
          if (fallbackTimer) clearTimeout(fallbackTimer);
          finishSplash();
        },
        { once: true }
      );

      video.play().catch(() => {
        fallbackTimer = setTimeout(finishSplash, 1800);
      });

      fallbackTimer = setTimeout(finishSplash, isMobileSplash ? 7000 : 9000);
    } else {
      finishSplash();
    }

    return () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (textTimer) clearTimeout(textTimer);
    };
  }, []);

  const handleSkip = () => {
    setLeaving(true);
    document.body.classList.remove("intro-active");
    setTimeout(() => document.body.classList.add("hero-revealed"), 350);
    setTimeout(() => {
      setHidden(true);
      if (videoRef.current) videoRef.current.pause();
    }, 1200);
  };

  if (hidden) return null;

  const classes = [
    "intro-curtain",
    videoReady ? "video-ready" : "",
    textIn ? "text-in" : "",
    leaving ? "is-leaving" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div id="intro-curtain" className={classes} aria-hidden={leaving}>
      <video
        ref={videoRef}
        id="intro-video"
        className="intro-bg-video"
        autoPlay
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <div className="intro-video-scrim" aria-hidden="true" />

      <div className="container intro-splash-layout">
        <div className="intro-splash-panel">
          <div className="intro-monogram intro-reveal" style={{ ["--d" as string]: "0s" }}>
            <svg viewBox="0 0 80 80" className="monogram-ring" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r="36"
                fill="none"
                stroke="#C8A870"
                strokeWidth="1"
                strokeDasharray="226"
                strokeDashoffset="226"
              />
            </svg>
            <img
              src="/imgs/webp/logoSaez.webp"
              alt="Logo Clínica Sáez"
              className="intro-logo-img"
            />
          </div>

          <p
            className="intro-splash-brand intro-reveal"
            style={{ ["--d" as string]: "0.35s" }}
          >
            CLÍNICA SÁEZ
          </p>
          <div
            className="intro-splash-sub intro-reveal"
            style={{ ["--d" as string]: "0.55s" }}
          >
            <span />
            <small>DERMATOLOGÍA &amp; ESTÉTICA</small>
            <span />
          </div>

          <h2 className="intro-quote">
            <span className="intro-reveal" style={{ ["--d" as string]: "0.8s" }}>
              Salud, ciencia y estética
            </span>
            <span className="intro-reveal" style={{ ["--d" as string]: "1.1s" }}>
              <em>en perfecta armonía</em>
            </span>
          </h2>

          <div
            className="intro-progress-wrap intro-reveal"
            style={{ ["--d" as string]: "1.35s" }}
          >
            <div className="intro-progress-bar" />
          </div>

          <button
            id="skip-intro"
            className="skip-intro-btn intro-reveal"
            style={{ ["--d" as string]: "1.5s" }}
            type="button"
            onClick={handleSkip}
          >
            Entrar a la clínica →
          </button>
        </div>
      </div>
    </div>
  );
}
