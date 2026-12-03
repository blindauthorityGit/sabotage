'use client';

import {useEffect} from 'react';

const targets = '.hero-copy h1, .section-head h2, .iron-chapter h2, .iron-hero h1, .detail-page h1, .release-card, .news-image, .iron-illustration, .random-gallery-grid li, .wear-photos > *, .feature-copy, .hero-copy > .lead, .manifesto-prose > p';

export default function SiteMotion() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const seen = new WeakSet<Element>();
    const running = new Set<Animation>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (preference.matches) continue;
        const heading = entry.target.matches('h1, h2');
        const animation = entry.target.animate([
          {opacity: 0, transform: heading ? 'translate(-16px, 12px)' : 'translateY(18px)'},
          {opacity: 1, transform: 'translate(0, 0)'},
        ], {duration: heading ? 540 : 440, easing: 'cubic-bezier(.16, 1, .3, 1)'});
        running.add(animation);
        animation.finished.then(() => running.delete(animation), () => running.delete(animation));
        if (heading) entry.target.closest('.section-head')?.classList.add('motion-entered');
      }
    }, {threshold: 0.06});

    function register() {
      document.querySelectorAll(targets).forEach(element => {
        if (seen.has(element)) return;
        seen.add(element);
        observer.observe(element);
      });
    }
    function updatePreference() {
      if (preference.matches) running.forEach(animation => animation.cancel());
    }
    register();
    // Register content rendered after client navigation or a language change.
    const changes = new MutationObserver(register);
    changes.observe(document.body, {childList: true, subtree: true});
    preference.addEventListener('change', updatePreference);
    return () => {
      observer.disconnect();
      changes.disconnect();
      preference.removeEventListener('change', updatePreference);
      running.forEach(animation => animation.cancel());
    };
  }, []);
  return null;
}
