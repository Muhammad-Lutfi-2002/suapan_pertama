import { useState } from 'react';
import { Star, Eye, EyeOff, MessageSquareHeart, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTimeID } from '../../utils/format';

export function AdminReviewsPage() {
  const { reviews, toggleReviewVisibility, toggleReviewTestimonial, replyReview } = useApp();

  const [ratingFilter, setRatingFilter] = useState<'ALL' | number>('ALL');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const filtered = reviews.filter((r) =>
    ratingFilter === 'ALL' ? true : r.rating === ratingFilter
  );

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const handleSendReply = (reviewId: string) => {
    const txt = (replyDrafts[reviewId] || '').trim();
    if (!txt) return;
    replyReview(reviewId, txt);
    setReplyDrafts((prev) => ({ ...prev, [reviewId]: '' }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Review & Testimonial Management</h1>
          <p className="text-xs text-muted mt-0.5">
            Moderasi ulasan pelanggan, pilih testimoni unggulan homepage, dan balas masukan pelanggan.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white border border-line rounded-2xl px-4 py-2.5 self-start sm:self-auto">
          <Star className="w-5 h-5 fill-[#D4943A] text-[#D4943A]" />
          <div className="text-xs">
            <span className="font-extrabold text-base text-ink tabular-nums">{avgRating}</span>
            <span className="text-muted ml-1.5">({reviews.length} ulasan)</span>
          </div>
        </div>
      </div>

      {/* Rating Filter */}
      <div className="flex flex-wrap gap-2">
        {(['ALL', 5, 4, 3, 2, 1] as const).map((rt) => (
          <button
            key={String(rt)}
            type="button"
            onClick={() => setRatingFilter(rt)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
              ratingFilter === rt
                ? 'bg-primary text-white'
                : 'bg-white border border-line text-ink'
            }`}
          >
            {rt === 'ALL' ? 'Semua Rating' : `${rt} Bintang`}
          </button>
        ))}
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filtered.map((rev) => (
          <div
            key={rev.id}
            className="bg-white rounded-2xl border border-line p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-sm text-ink">{rev.customerName}</span>
                  <span className="font-mono text-[11px] text-muted">{rev.orderNumber}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      rev.status === 'TAMPIL'
                        ? 'bg-[#E5F2EB] text-[#2F7A5A]'
                        : 'bg-[#F2ECE9] text-muted'
                    }`}
                  >
                    {rev.status === 'TAMPIL' ? 'Ditampilkan' : 'Disembunyikan'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-primary mt-0.5">{rev.productName}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleReviewTestimonial(rev.id)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    rev.isTestimonial
                      ? 'bg-tint border-primary text-primary'
                      : 'border-line text-muted hover:text-ink'
                  }`}
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" />
                  <span>{rev.isTestimonial ? 'Testimoni Homepage' : 'Jadikan Testimoni'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleReviewVisibility(rev.id)}
                  className="px-3 py-1.5 rounded-lg border border-line text-xs font-bold text-ink inline-flex items-center gap-1.5"
                >
                  {rev.status === 'TAMPIL' ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Sembunyikan</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Tampilkan</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < rev.rating ? 'fill-[#D4943A] text-[#D4943A]' : 'text-line'
                  }`}
                />
              ))}
              <span className="text-[11px] text-muted ml-2 tabular-nums">
                {formatDateTimeID(rev.createdAt)}
              </span>
            </div>

            <p className="text-sm text-ink leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>

            {rev.adminReply && (
              <div className="p-3 rounded-xl bg-canvas border border-line text-xs">
                <p className="font-bold text-primary">Balasan Dapur Suapan Pertama:</p>
                <p className="text-ink mt-0.5">{rev.adminReply}</p>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={replyDrafts[rev.id] ?? ''}
                onChange={(e) =>
                  setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                }
                placeholder={
                  rev.adminReply ? 'Perbarui balasan untuk pelanggan...' : 'Tulis balasan publik...'
                }
                className="flex-1 h-9 px-3 rounded-xl border border-line text-xs"
              />
              <button
                type="button"
                onClick={() => handleSendReply(rev.id)}
                className="px-4 h-9 rounded-xl bg-primary text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Balas</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
