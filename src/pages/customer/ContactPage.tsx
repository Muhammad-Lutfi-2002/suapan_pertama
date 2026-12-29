import { useLayoutEffect, useRef, useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { gsap, prefersReducedMotion } from '../../utils/gsapSetup';

export function ContactPage() {
  const { content, showToast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.contact-stagger', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    showToast('Pesan Anda telah dicatat. Tim Suapan Pertama akan segera menghubungi Anda.', 'success');
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div ref={rootRef} className="bg-canvas min-h-screen py-10 md:py-14">
      <div className="max-w-[1000px] mx-auto px-4 md:px-6 space-y-8">
        <div className="contact-stagger">
          <h1 className="page-title">
            Hubungi Suapan Pertama
          </h1>
          <p className="text-sm text-muted mt-1">
            Ingin konsultasi pesanan nasi box acara, jadwal katering khusus, atau bantuan pesanan? Hubungi kami di sini.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="contact-stagger md:col-span-5 bg-white rounded-2xl border border-line p-6 space-y-4">
            <h2 className="text-base font-bold text-ink">Informasi Dapur &amp; Kontak</h2>
            <ul className="space-y-3.5 text-sm text-ink">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-muted">Alamat Dapur (Lokasi Pickup)</p>
                  <p>{content.storeAddress}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-muted">Jam Operasional</p>
                  <p>{content.operationalHoursText}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-muted">Telepon &amp; WhatsApp</p>
                  <p>+{content.contactWhatsapp} / {content.contactPhone}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-bold text-muted">Email</p>
                  <p>{content.contactEmail}</p>
                </div>
              </li>
            </ul>

            <a
              href={`https://wa.me/${content.contactWhatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 rounded-full bg-[#4F6B45] hover:bg-[#3F7056] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat WhatsApp Langsung</span>
            </a>
          </div>

          <form
            onSubmit={handleSubmit}
            className="contact-stagger md:col-span-7 bg-white rounded-2xl border border-line p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-ink">Kirim Pertanyaan / Permintaan Katering</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nama Anda</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nomor WhatsApp</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08..."
                  className="w-full h-11 px-3.5 rounded-xl border border-line text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1">Pesan / Detail Kebutuhan</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Contoh: Saya ingin pesan 40 Nasi Box Ayam Kremes untuk hari Sabtu..."
                className="w-full p-3.5 rounded-xl border border-line text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Pesan</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
