import { Star } from 'lucide-react';
import type { Review } from '../../../types';
import { SectionHeading } from '../../ui/SectionHeading';
import { cn } from '../../../lib/cn';

interface TestimonialsSectionProps {
  testimonials: Review[];
}

function initialsOf(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  if (testimonials.length === 0) return null;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-rose-soft py-12 md:py-16"
    >
      <div className="container-page">
        <SectionHeading
          id="testimonials-heading"
          kicker="Cerita Hangat Pelanggan"
          title="Kata Mereka yang Sudah Mencoba"
          description="Ulasan asli dari pelanggan yang telah memesan hidangan rumahan Suapan Pertama."
          className="mb-10"
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-0">
          {testimonials.slice(0, 3).map((review) => (
            <figure
              key={review.id}
              className="flex flex-col border-t border-rose/60 pt-6 first:border-t-0 first:pt-0 md:border-l md:border-t-0 md:px-8 md:py-0 md:first:border-l-0 md:first:pl-0 md:last:pr-0"
            >
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'h-4 w-4',
                      i < review.rating
                        ? 'fill-saffron text-saffron-strong'
                        : 'fill-transparent text-rose/60'
                    )}
                  />
                ))}
              </div>
              <span className="sr-only">Rating {review.rating} dari 5 bintang</span>

              <blockquote className="mt-4 font-editorial text-xl leading-snug text-ink">
                &ldquo;{review.comment}&rdquo;
              </blockquote>

              <figcaption className="mt-auto flex items-center gap-3 pt-6">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-editorial text-base font-semibold text-primary shadow-xs"
                >
                  {initialsOf(review.customerName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{review.customerName}</p>
                  <p className="truncate text-xs text-muted">Memesan {review.productName}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
