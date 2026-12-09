"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import introJs from "intro.js";

import "intro.js/introjs.css";

function GuideContent() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const activePhaseRef = useRef<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const isDone = localStorage.getItem("shortlistme_onboarding_done") === "true";
    if (isDone) return;

    let currentPhase = localStorage.getItem("shortlistme_tour_phase");

    // Auto-start on dashboard overview
    if (!currentPhase && pathname === "/dashboard") {
      localStorage.setItem("shortlistme_tour_phase", "overview");
      currentPhase = "overview";
    }

    const waitForElements = (selectors: string[], callback: () => void) => {
      const interval = setInterval(() => {
        const allExist = selectors.every(s => document.querySelector(s));
        if (allExist) {
          clearInterval(interval);
          callback();
        }
      }, 250);
      setTimeout(() => clearInterval(interval), 15000);
    };

    const getTourStep = (selector: string, stepConfig: any) => {
      if (selector.startsWith('.')) {
        const els = document.querySelectorAll(selector);
        for (let i = 0; i < els.length; i++) {
          const el = els[i] as HTMLElement;
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            return {
              ...stepConfig,
              element: el,
              position: el.getAttribute('data-tour-pos') || stepConfig.position || "bottom"
            };
          }
        }
      }
      return { element: selector, ...stepConfig };
    };

    // Only steps whose element is on the page (the checklist shows once a portfolio exists).
    const present = <T extends { element?: unknown }>(steps: T[]) =>
      steps.filter((st) => typeof st.element !== "string" || document.querySelector(st.element));

    const startTour = (steps: any[], onCompletePhase: () => void, timeoutMs: number = 500, nextLabel: string = "Done") => {
      if (document.querySelector('.introjs-helperLayer')) return; // Already active

      const intro = introJs();
      let isCompleting = false;

      document.body.classList.add('tour-active');

      intro.setOptions({
        showProgress: true, 
        showBullets: false, 
        exitOnOverlayClick: false,
        steps: steps,
        nextLabel: "Next",
        prevLabel: "Back",
        doneLabel: nextLabel,
      });

      const handleScroll = () => {
        if (document.querySelector('.introjs-helperLayer')) {
          intro.refresh();
        }
      };

      // capture phase allows us to catch all nested scrolling
      window.addEventListener('scroll', handleScroll, true);

      const cleanUp = () => {
        window.removeEventListener('scroll', handleScroll, true);
        document.body.classList.remove('tour-active');
      };

      intro.oncomplete(() => {
        isCompleting = true;
        cleanUp();
        onCompletePhase();
      });

      intro.onexit(() => {
        cleanUp();
        if (!isCompleting) localStorage.setItem("shortlistme_onboarding_done", "true");
      });

      setTimeout(() => intro.start(), timeoutMs);
    };

    if (currentPhase === "overview" && pathname === "/dashboard" && activePhaseRef.current !== "overview") {
      activePhaseRef.current = "overview";
      waitForElements(["#tour-sync-resume", "#tour-notifications", ".tour-portfolio-studio"], () => {
        startTour(present([
          { intro: "<b>Welcome to ShortlistMe</b><br/><br/>A quick look round the dashboard. You can skip it at any point." },
          { element: "#tour-sync-resume", intro: "<b>Your resume</b><br/><br/>Upload a PDF or Word file here to build your portfolio. Upload a newer one later to rebuild it.", position: "bottom" },
          { element: "#tour-profile-strength", intro: "<b>What's missing</b><br/><br/>Things your page doesn't have yet. Each one opens the place to add it.", position: "bottom" },
          { element: "#tour-notifications", intro: "<b>Notifications</b><br/><br/>You get a note here when someone opens your page, comes back to it, clicks a link or stays more than two minutes.", position: "bottom" },
          getTourStep(".tour-portfolio-studio", { intro: "<b>Portfolio</b><br/><br/>Next, the editor, where you change what's on your page and how it looks.", position: "right" })
        ]), () => {
          localStorage.setItem("shortlistme_tour_phase", "portfolio");
          router.push("/dashboard/portfolio?edit=true");
        }, 500, "Open the editor");
      });
    }

    if (currentPhase === "portfolio" && pathname === "/dashboard/portfolio" && searchParams.get("edit") === "true" && activePhaseRef.current !== "portfolio") {
      activePhaseRef.current = "portfolio";
      waitForElements(["#tour-editor-sidebar", "#tour-preview-frame", ".tour-insights"], () => {
        startTour([
          { element: "#tour-editor-sidebar", intro: "<b>Your details</b><br/><br/>Edit text, remove entries, hide sections and pick a theme here.", position: "right" },
          { element: "#tour-preview-frame", intro: "<b>Preview</b><br/><br/>This is how your page will look. Press Publish to put your changes live.", position: "left" },
          getTourStep(".tour-insights", { intro: "<b>Analytics</b><br/><br/>Next, who has been looking at your page.", position: "right" })
        ], () => {
          localStorage.setItem("shortlistme_tour_phase", "insights");
          router.push("/dashboard/analytics");
        }, 500, "Open analytics");
      });
    }

    if (currentPhase === "insights" && pathname === "/dashboard/analytics" && activePhaseRef.current !== "insights") {
      activePhaseRef.current = "insights";
      waitForElements(["#tour-insights-metrics", "#tour-insights-graph", ".tour-settings"], () => {
        startTour([
          { element: "#tour-insights-metrics", intro: "<b>The numbers</b><br/><br/>Views, unique visitors, link clicks and time spent on your page.", position: "bottom" },
          { element: "#tour-insights-graph", intro: "<b>Over time</b><br/><br/>Views and clicks by day. You can change the date range.", position: "bottom" },
          getTourStep(".tour-settings", { intro: "<b>Settings</b><br/><br/>Last stop: your page's address and who can see it.", position: "right" })
        ], () => {
          localStorage.setItem("shortlistme_tour_phase", "settings");
          router.push("/dashboard/settings?tab=General");
        }, 500, "Open settings");
      });
    }

    if (currentPhase === "settings" && pathname === "/dashboard/settings" && searchParams.get("tab") === "General" && activePhaseRef.current !== "settings") {
      activePhaseRef.current = "settings";
      waitForElements(["#tour-settings-brand", "#tour-settings-visibility"], () => {
        startTour([
          { element: "#tour-settings-brand", intro: "<b>Your address</b><br/><br/>Change the link to your page, like shortlistme.site/yourname.", position: "bottom" },
          { element: "#tour-settings-visibility", intro: "<b>Visibility</b><br/><br/>Turn this off to hide your page.", position: "bottom" },
          { intro: "<b>That's everything</b><br/><br/>Everything here is in the sidebar whenever you need it." }
        ], () => {
          localStorage.setItem("shortlistme_onboarding_done", "true");
          router.push("/dashboard");
        }, 500, "Finish");
      });
    }

  }, [pathname, mounted, router, searchParams]);

  return (
    <style jsx global>{`
      /* Interaction Lock: Target only the app content containers */
      body.tour-active main,
      body.tour-active aside,
      body.tour-active header,
      body.tour-active .cl-rootBox {
        pointer-events: none !important;
        opacity: 0.8;
      }

      /* Ensure Intro.js elements are always interactive and properly layered */
      .introjs-tooltip, 
      .introjs-overlay, 
      .introjs-helperLayer, 
      .introjs-tooltipReferenceLayer {
        pointer-events: auto !important;
      }
      
      /* Tooltip card */
      .introjs-tooltip {
        background: var(--bg) !important;
        border-radius: 12px !important;
        border: 1px solid var(--border) !important;
        padding: 24px 24px 84px 24px !important; 
        width: calc(100vw - 40px) !important; /* Mobile fallback */
        min-width: 280px !important;
        max-width: 480px !important;
        overflow: visible !important;
      }
      
      @media (min-width: 480px) {
        .introjs-tooltip {
          min-width: 400px !important;
          width: auto !important;
        }
      }
      
      .introjs-tooltip-title {
        display: none !important;
      }
      
      .introjs-tooltiptext {
        font-family: var(--font-body) !important;
        font-size: 15px !important;
        line-height: 1.6 !important;
        color: var(--text-secondary) !important;
        margin: 0 !important;
        padding: 0 0 24px 0 !important; /* Added 24px bottom padding */
      }

      /* Headline Styling */
      .introjs-tooltiptext b:first-child {
        display: block !important;
        font-family: var(--font-display) !important;
        font-size: 20px !important;
        font-weight: 800 !important;
        color: var(--text) !important;
        margin-bottom: 0px !important; /* Reduced from 8px */
        padding-right: 0px !important; /* Removed space for the skip button */
        letter-spacing: -0.02em !important;
      }
      
      .introjs-tooltipbuttons {
        position: absolute !important;
        bottom: 0 !important;
        left: 0 !important;
        right: 0 !important;
        padding: 0 24px !important;
        height: 72px !important;
        border-top: 1px solid var(--border) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: flex-end !important;
        gap: 12px !important;
        background: var(--bg-secondary) !important;
        border-radius: 0 0 12px 12px !important;
      }
      
      .introjs-button {
        text-shadow: none !important;
        border: none !important;
        background: var(--primary) !important;
        color: white !important;
        font-family: var(--font-body) !important;
        font-weight: 600 !important;
        font-size: 14px !important;
        border-radius: 8px !important;
        padding: 10px 24px !important;
        min-width: 80px !important; /* Consistent button width */
        text-align: center !important;
        transition: all 0.2s ease !important;
        box-shadow: var(--shadow-sm) !important;
        cursor: pointer !important;
      }

      .introjs-button:hover {
        background: var(--primary-dark) !important;
      }

      .introjs-prevbutton {
        background: var(--bg-tertiary) !important;
        color: var(--text) !important;
        box-shadow: none !important;
        margin-right: auto !important; /* Pushes the next button to the right end */
      }
      
      /* Skip button: Moved to footer, left of Next */
      .introjs-skipbutton {
        display: inline-block !important;
        background: var(--bg-tertiary) !important;
        color: var(--text) !important;
        font-family: var(--font-body) !important;
        font-weight: 600 !important;
        font-size: 14px !important;
        border-radius: 8px !important;
        padding: 10px 24px !important;
        text-align: center !important;
        transition: all 0.2s ease !important;
        cursor: pointer !important;
        border: none !important;
        margin-left: auto !important; /* This + margin-right: auto on prevbutton centers this or pushes it next to next */
      }

      .introjs-skipbutton:hover {
        background: var(--border) !important;
      }

      /* Fix button order: Prev ... Skip, Next */
      .introjs-tooltipbuttons {
        display: flex !important;
        align-items: center !important;
        gap: 12px !important;
      }
      
      .introjs-prevbutton { order: 1 !important; margin-right: auto !important; }
      .introjs-skipbutton { order: 2 !important; margin-left: auto !important; }
      .introjs-nextbutton { order: 3 !important; }
      .introjs-disabled { display: none !important; }
      
      .introjs-arrow.left { border-right-color: var(--bg) !important; }
      .introjs-arrow.right { border-left-color: var(--bg) !important; }
      .introjs-arrow.top { border-bottom-color: var(--bg) !important; }
      .introjs-arrow.bottom { border-top-color: var(--bg-secondary) !important; }
      
      .introjs-overlay {
        opacity: 0.8 !important;
      }

      .introjs-bullets {
        display: none !important;
      }

      /* Progress bar along the top */
      .introjs-progress {
        background-color: var(--border) !important;
        height: 4px !important;
        margin: 0 !important;
        padding: 0 !important;
        border-radius: 12px 12px 0 0 !important;
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        overflow: hidden !important;
        z-index: 100 !important;
      }
      .introjs-progressbar {
        background: var(--primary) !important;
        height: 100% !important;
      }

      .introjs-tooltip {
        /* Ensure the progress bar doesn't get cut off weirdly */
        overflow: hidden !important; 
        padding-top: 36px !important; /* Make room for the top progress bar */
      }
    `}</style>
  );
}

export default function OnboardingGuide() {
  return (
    <Suspense fallback={null}>
      <GuideContent />
    </Suspense>
  );
}
