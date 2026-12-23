'use client';

import {useEffect} from 'react';

const parallaxStrength = 1.25;

const depthTargets = '.hero-copy, .hero-art, .section-head h2, .iron-chapter h2, .iron-hero-heading, .detail-page h1, .release-card, .news-image, .iron-illustration, .random-gallery-grid li, .wear-photos > *, .feature > div:first-child';

const targets = '.hero-copy h1, .section-head h2, .iron-chapter h2, .iron-hero h1, .detail-page h1, .release-card, .news-image, .iron-illustration, .random-gallery-grid li, .wear-photos > *, .feature-copy, .hero-copy > .lead, .manifesto-prose > p';

export default function SiteMotion() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const seen = new WeakSet<Element>();
    const running = new Set<Animation>();
    const depth = new Map<HTMLElement, {x: number; y: number; amount: number; horizontal: boolean; scale: number; zoom: number}>();
    const visible = new Set<HTMLElement>();
    let frame = 0;
    let previousTime = 0;

    function schedule() {
      if (!frame && !preference.matches) frame = requestAnimationFrame(moveDepth);
    }
    function moveDepth(time: number) {
      frame = 0;
      if (preference.matches) return;
      const blend = 1 - Math.exp(-Math.min(time - previousTime || 16, 48) / 95);
      previousTime = time;
      const height = innerHeight;
      const mobile = innerWidth <= 760;
      let moving = false;
      // Read all positions before writing styles to avoid repeated layout work.
      const positions = [...visible].flatMap(element => {
        const state = depth.get(element);
        if (!state || !element.isConnected) return [];
        const rect = element.getBoundingClientRect();
        const progress = Math.max(-1, Math.min(1,
          (height / 2 - (rect.top - state.y + rect.height / 2)) / ((height + rect.height / state.scale) / 2)));
        const distance = progress * state.amount * parallaxStrength * (mobile ? .35 : 1);
        const scale = 1 + (1 - Math.abs(progress)) * state.zoom * (mobile ? .5 : 1);
        return [{element, state, scale, x: state.horizontal ? distance : 0, y: state.horizontal ? 0 : distance}];
      });
      positions.forEach(({element, state, x, y, scale}) => {
        state.x += (x - state.x) * blend;
        state.y += (y - state.y) * blend;
        state.scale += (scale - state.scale) * blend;
        element.style.scale = state.scale.toFixed(5);
        element.style.translate = `${state.x.toFixed(2)}px ${state.y.toFixed(2)}px`;
        if (Math.abs(x - state.x) + Math.abs(y - state.y) > .08 || Math.abs(scale - state.scale) > .0001) moving = true;
      });
      if (moving) schedule();
    }
    const depthObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const element = entry.target as HTMLElement;
        if (entry.isIntersecting) visible.add(element);
        else visible.delete(element);
      });
      schedule();
    }, {rootMargin: '120px'});
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (preference.matches) continue;
        const heading = entry.target.matches('h1, h2');
        const rect = entry.target.getBoundingClientRect();
        const stagger = heading ? 0 : Math.min(120, Math.max(0, rect.left / innerWidth * 120));
        // Keep text and artwork at full opacity so their colors never fade from the background.
        const animation = entry.target.animate([
          {transform: heading ? 'translate(-15px, 30px)' : 'translateY(37.5px)'},
          {transform: 'translate(0, 0)'},
        ], {duration: heading ? 900 : 760, delay: stagger, fill: 'backwards', easing: 'cubic-bezier(.2, .7, .2, 1)'});
        running.add(animation);
        animation.finished.then(() => running.delete(animation), () => running.delete(animation));
        if (heading) entry.target.closest('.section-head')?.classList.add('motion-entered');
      }
    }, {threshold: 0.06});

    function register() {
      depth.forEach((state, element) => {
        if (!element.isConnected) {
          depthObserver.unobserve(element);
          visible.delete(element);
          depth.delete(element);
        }
      });
      document.querySelectorAll<HTMLElement>(depthTargets).forEach(element => {
        if (depth.has(element)) return;
        const horizontal = element.matches('.hero-copy, h2, .iron-hero-heading');
        const amount = element.matches('.hero-copy') ? -64
          : element.matches('.hero-art') ? -42
          : horizontal ? -22
          : element.matches('.release-card, .random-gallery-grid li') ? (element.parentElement && Array.from(element.parentElement.children).indexOf(element) % 2 ? 6 : -6)
          : -28;
        const zoom = element.matches('h1, h2, .hero-copy, .iron-hero-heading') ? .04 : .08;
        depth.set(element, {x: 0, y: 0, amount, horizontal, scale: 1, zoom});
        depthObserver.observe(element);
      });
      document.querySelectorAll(targets).forEach(element => {
        if (seen.has(element)) return;
        seen.add(element);
        observer.observe(element);
      });
    }
    function updatePreference() {
      if (preference.matches) {
        running.forEach(animation => animation.cancel());
        cancelAnimationFrame(frame);
        frame = 0;
        depth.forEach((state, element) => {
          element.style.removeProperty('translate');
          element.style.removeProperty('scale');
          state.scale = 1;
          state.x = state.y = 0;
        });
      } else schedule();
    }
    register();
    // Register content rendered after client navigation or a language change.
    const changes = new MutationObserver(register);
    changes.observe(document.body, {childList: true, subtree: true});
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    preference.addEventListener('change', updatePreference);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      depthObserver.disconnect();
      depth.forEach((state, element) => {
        element.style.removeProperty('translate');
        element.style.removeProperty('scale');
      });
      observer.disconnect();
      changes.disconnect();
      preference.removeEventListener('change', updatePreference);
      running.forEach(animation => animation.cancel());
    };
  }, []);
  return null;
}
