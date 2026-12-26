"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}
import {
  FEATURED_VIDEO,
  featuredVideoEmbedUrl,
  featuredVideoPosterUrl,
} from "@/config/featured-video";

export function HomeScripts() {
  useEffect(() => {
    document.body.classList.add("zk0-home");
    const toggle = document.getElementById("z-theme-toggle");
    const onToggle = () => {
      const root = document.documentElement;
      const cur = root.getAttribute("data-theme");
      const prefersDark =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      const next = cur
        ? cur === "dark"
          ? "light"
          : "dark"
        : prefersDark
          ? "light"
          : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("zk0-theme", next);
      } catch {
        /* ignore */
      }
    };
    toggle?.addEventListener("click", onToggle);

    const menuBtn = document.getElementById("z-menu-toggle");
    const mobileNav = document.getElementById("z-mobile-nav");
    const onMenu = () => {
      if (!mobileNav || !menuBtn) return;
      const opening = mobileNav.hasAttribute("hidden");
      if (opening) mobileNav.removeAttribute("hidden");
      else mobileNav.setAttribute("hidden", "");
      menuBtn.setAttribute("aria-expanded", String(opening));
    };
    menuBtn?.addEventListener("click", onMenu);

    const btn = document.getElementById("z-reg-toggle");
    const form = document.getElementById("z-reg-form") as HTMLFormElement | null;
    const heroJoin = document.getElementById("z-hero-join");
    function openForm(doorVal?: string | null) {
      if (!form) return;
      form.hidden = false;
      btn?.setAttribute("aria-expanded", "true");
      if (doorVal) {
        const radio = form.querySelector(
          `input[name="z-door"][value="${doorVal}"]`,
        ) as HTMLInputElement | null;
        if (radio) radio.checked = true;
      }
      document.getElementById("z-name")?.focus();
    }
    const onReg = () => {
      if (!form || !btn) return;
      const opening = form.hidden;
      form.hidden = !opening;
      btn.setAttribute("aria-expanded", String(opening));
    };
    btn?.addEventListener("click", onReg);
    heroJoin?.addEventListener("click", () => openForm());
    const doorBtns = document.querySelectorAll(".z-door-action[data-door]");
    doorBtns.forEach((el) => {
      el.addEventListener("click", () => {
        openForm(el.getAttribute("data-door"));
        form?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
    const onSubmit = (e: Event) => {
      e.preventDefault();
      if (!form) return;
      const name = (document.getElementById("z-name") as HTMLInputElement).value.trim();
      const email = (document.getElementById("z-email") as HTMLInputElement).value.trim();
      const doorEl = form.querySelector(
        'input[name="z-door"]:checked',
      ) as HTMLInputElement | null;
      const role = doorEl ? doorEl.value : "Run a training node";
      const title = `Put my name down — ${role}`;
      const lines = [`Name or handle: ${name}`];
      if (email) lines.push(`Contact: ${email}`);
      lines.push(`How I want to help: ${role}`, "", "Filed from the zk0.bot Ways In form.");
      const url = `https://github.com/zk0bot/zk0/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(lines.join("\n"))}`;
      window.open(url, "_blank", "noopener");
    };
    form?.addEventListener("submit", onSubmit);

    const newsForm = document.getElementById(
      "z-newsletter-form",
    ) as HTMLFormElement | null;
    const onNews = (e: Event) => {
      e.preventDefault();
      const emailEl = document.getElementById(
        "z-newsletter-email",
      ) as HTMLInputElement | null;
      const websiteEl = newsForm?.querySelector(
        'input[name="website"]',
      ) as HTMLInputElement | null;
      const submitBtn = document.getElementById(
        "z-newsletter-submit",
      ) as HTMLButtonElement | null;
      const statusEl = document.getElementById("z-newsletter-status");
      const email = emailEl ? emailEl.value.trim() : "";
      const website = websiteEl ? websiteEl.value : "";
      const setStatus = (msg: string, kind: string) => {
        if (!statusEl) return;
        statusEl.textContent = msg;
        statusEl.className =
          "z-newsletter-status" + (kind ? ` is-${kind}` : "");
      };
      if (!email) {
        setStatus("Enter an email address.", "error");
        return;
      }
      if (submitBtn) submitBtn.disabled = true;
      setStatus("Subscribing...", "");
      fetch("/api/newsletter/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (res.status === 429) {
            setStatus("Too many requests. Try again in a few minutes.", "error");
            return;
          }
          if (res.ok && data.success) {
            setStatus(
              "Check your email to confirm. We only add you after you click the confirmation link.",
              "ok",
            );
            if (emailEl) emailEl.value = "";
            window.gtag?.("event", "newsletter_subscribe", {
              method: "website_form",
            });
          } else {
            setStatus("Could not subscribe right now. Try again later.", "error");
          }
        })
        .catch(() => {
          setStatus("Could not reach the signup service.", "error");
        })
        .finally(() => {
          if (submitBtn) submitBtn.disabled = false;
        });
    };
    newsForm?.addEventListener("submit", onNews);

    const poster = document.getElementById(
      "z-yt-poster",
    ) as HTMLImageElement | null;
    const onPosterError = () => {
      if (!poster) return;
      poster.onerror = null;
      poster.src = featuredVideoPosterUrl("hqdefault");
    };
    if (poster) poster.addEventListener("error", onPosterError);

    const playBtn = document.getElementById("z-yt-play");
    const onPlay = () => {
      const frame = document.getElementById("z-yt-frame");
      if (!frame) return;
      const iframe = document.createElement("iframe");
      iframe.src = featuredVideoEmbedUrl();
      iframe.title = FEATURED_VIDEO.title;
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      frame.replaceChildren(iframe);
    };
    playBtn?.addEventListener("click", onPlay);

    return () => {
      document.body.classList.remove("zk0-home");
      toggle?.removeEventListener("click", onToggle);
      menuBtn?.removeEventListener("click", onMenu);
      btn?.removeEventListener("click", onReg);
      form?.removeEventListener("submit", onSubmit);
      newsForm?.removeEventListener("submit", onNews);
      poster?.removeEventListener("error", onPosterError);
      playBtn?.removeEventListener("click", onPlay);
    };
  }, []);
  return null;
}
