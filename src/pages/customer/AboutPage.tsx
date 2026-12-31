import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Heart, Utensils, Clock, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FoodImage } from '../../components/common/FoodImage';
import { PinkFloralOrnament } from '../../components/common/PinkOrnaments';
import { gsap, prefersReducedMotion } from '../../utils/gsapSetup';

export function AboutPage() {
  const { content } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.about-hero-copy > *', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        clearProps: 'transform,opacity',
      }).from(
        '.about-hero-img',
        {
          clipPath: 'inset(6% 4% 6% 4% round 12px)',
          scale: 1.08,
          opacity: 0,
          duration: 0.9,
          clearProps: 'transform,clipPath,opacity',
        },
        0.1
      );

      gsap.from('.about-pillar-card', {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.about-pillar-grid',
          start: 'top 85%',
          once: true,
        },
      });

      gsap.from('.about-commitment-box', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.about-commitment-box',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.utils.toArray<HTMLElement>('[data-parallax-speed]').forEach((el) => {
        const speed = Number(el.dataset.parallaxSpeed || 0);
        if (!speed) return;
        gsap.to(el, {
          y: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative bg-canvas min-h-screen py-10 md:py-14 overflow-x-clip">
      <PinkFloralOrnament
        className="hidden md:block absolute top-6 -right-12 w-48 h-48 opacity-55"
        speed={-30}
      />

      <div className="max-w-[1000px] mx-auto px-4 md:px-6 space-y-10 relative z-10">
        <div className="bg-white rounded-2xl border border-line overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="about-hero-copy md:col-span-6 p-7 md:p-10 flex flex-col justify-center space-y-4">
            <span className="text-xs font-bold text-primary">
              Kisah Dapur Kami
            </span>
            <h1 className="page-title">
              {content.aboutTitle}
            </h1>
            <p className="text-sm text-muted leading-relaxed">{content.aboutStory}</p>
            <div className="pt-2">
              <Link
                to="/menu-hari-ini"
                className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary-hover active:scale-[0.98]"
              >
                Lihat Menu Hari Ini
              </Link>
            </div>
          </div>
          <div className="md:col-span-6 min-h-[260px] overflow-hidden">
            <div className="about-hero-img w-full h-full">
              <FoodImage
                src={content.heroImage}
                alt="Dapur Suapan Pertama"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="about-pillar-grid grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="about-pillar-card bg-white rounded-2xl border border-line p-6 space-y-2">
            <Heart className="w-6 h-6 text-primary" />
            <h2 className="text-base font-bold text-ink">Bumbu Ulek Segar</h2>
            <p className="text-xs text-muted leading-relaxed">
              Seluruh bumbu dasar diracik segar setiap pagi tanpa pengawet maupun MSG berlebih.
            </p>
          </div>
          <div className="about-pillar-card bg-white rounded-2xl border border-line p-6 space-y-2">
            <Utensils className="w-6 h-6 text-primary" />
            <h2 className="text-base font-bold text-ink">Kuota Masak Terbatas</h2>
            <p className="text-xs text-muted leading-relaxed">
              Setiap menu harian dibatasi jumlah porsinya agar kematangan dan kehangatan hidangan tetap terjaga.
            </p>
          </div>
          <div className="about-pillar-card bg-white rounded-2xl border border-line p-6 space-y-2">
            <Clock className="w-6 h-6 text-primary" />
            <h2 className="text-base font-bold text-ink">Tepat Waktu Sesuai Slot</h2>
            <p className="text-xs text-muted leading-relaxed">
              Sistem penjadwalan slot memastikan pesanan Anda dimasak tepat menjelang waktu pengiriman.
            </p>
          </div>
        </div>

        <div className="about-commitment-box bg-white rounded-2xl border border-line p-6 md:p-8 space-y-4">
          <h2 className="section-title font-editorial text-2xl font-bold text-ink">
            Komitmen Kualitas Suapan Pertama
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {content.aboutHighlights.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2.5 text-sm text-ink">
                <CheckCircle2 className="w-4 h-4 text-leaf shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-line flex flex-wrap gap-6 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-primary" />
              {content.storeAddress}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-primary" />
              {content.operationalHoursText}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
