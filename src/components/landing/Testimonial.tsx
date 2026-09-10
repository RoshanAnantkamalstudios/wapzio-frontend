"use client";

import { Star } from "lucide-react";
import React from "react";
import Images from "../../shared/Image";
import { TestimonialProps } from "../../types/landingPage";

/**
 * Every testimonial rendered here comes from Testimonial Management in the admin
 * panel, via landing_page.testimonials_section.testimonials.
 *
 * There is deliberately no fallback array. This section previously shipped twelve
 * hardcoded testimonials written for an apartment/society management product
 * ("gate pass management", "society's finances", roles like Society Secretary),
 * illustrated with Unsplash stock portraits attributed to named individuals and
 * badged as Google Reviews. None of it was real, none of it was about Wapzio, and
 * it rendered on the homepage whether or not the CMS had any content. If there
 * are no testimonials to show, the section renders nothing.
 */
interface TestimonialItem {
  name: string;
  role: string;
  rating: number;
  avatar: string;
  comment: string;
}

const TestimonialCard = ({ item }: { item: TestimonialItem }) => (
  <div className="w-[300px] sm:w-[380px] shrink-0 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between select-none mx-2.5 sm:mx-3">
    <div>
      {/* Stars only. The "Google Review" badge that sat here was a hardcoded
          string with a Google logo — nothing in this codebase reads the Google
          Business Profile API, so it attributed every quote to a review platform
          it never came from. */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1 text-amber-400">
          {[...Array(item.rating || 5)].map((_, i) => (
            <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
          ))}
        </div>
      </div>

      {/* Quote */}
      <p className="text-slate-700 italic leading-relaxed text-sm font-medium mb-6">
        &ldquo;{item.comment}&rdquo;
      </p>
    </div>

    {/* User Profile */}
    <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
      {item.avatar ? (
        <Images
          src={item.avatar}
          alt={item.name}
          className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200"
          width={40}
          height={40}
          unoptimized
        />
      ) : (
        // Same 40×40 slot, so the card keeps its shape when a testimonial has no
        // photo — rather than borrowing a stranger's face from a stock library.
        <span
          aria-hidden
          className="w-10 h-10 rounded-full shrink-0 border border-slate-200 bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500"
        >
          {item.name.trim().charAt(0).toUpperCase()}
        </span>
      )}
      <div className="min-w-0">
        <h3 className="font-bold text-slate-900 text-sm leading-tight truncate">{item.name}</h3>
        <p className="text-xs text-slate-500 font-medium truncate">{item.role}</p>
      </div>
    </div>
  </div>
);

const Testimonial: React.FC<TestimonialProps> = ({ data }) => {
  const testimonials: TestimonialItem[] = (data?.testimonials || [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((item: any) => item._id)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .filter((item: any) => !!item && typeof item === "object")
    // Unlike the plans populate, the landing-page controller puts no `match` on
    // testimonials, so a testimonial switched off in Testimonial Management still
    // arrives here if Landing Page Setup references it. `status` is selected, so
    // honour it on this side.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .filter((item: any) => item.status !== false)
    // A testimonial with no quote and no name is not a testimonial. The old
    // defaults here ("Verified Customer", "Excellent product and service!")
    // invented an endorsement for an empty record.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .filter((item: any) => item.description && item.user_name)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((item: any) => ({
      name: item.user_name,
      role: item.user_post || "",
      rating: Math.round(item.rating || 5),
      // No stock-photo fallback: attaching an Unsplash portrait to a named
      // customer with a job title misrepresents a real person.
      avatar: item.user_image || "",
      comment: item.description,
    }));

  // Nothing real to show — render nothing rather than filling the space.
  if (testimonials.length === 0) return null;

  // Split across the two marquee rows so both stay populated from real content.
  // With only a handful of testimonials a single row is used, so the second row
  // is never just a duplicate of the first.
  const useTwoRows = testimonials.length >= 4;
  const splitAt = Math.ceil(testimonials.length / 2);
  const row1Data = useTwoRows ? testimonials.slice(0, splitAt) : testimonials;
  const row2Data = useTwoRows ? testimonials.slice(splitAt) : [];

  // Duplicate arrays for seamless marquee infinite loop
  const marqueeRow1 = [...row1Data, ...row1Data, ...row1Data];
  const marqueeRow2 = [...row2Data, ...row2Data, ...row2Data];

  return (
    <section id="testimonials" className="py-8 sm:py-10 lg:py-12 bg-slate-50/60 overflow-hidden relative border-t border-slate-100">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[350px] bg-emerald-500/5 blur-[120px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8 text-center relative z-10">
        {/* Was a hardcoded "4.9 / 5 Rating on Google Reviews" badge. Nothing
            computed that score and nothing verified it against Google, so it is
            replaced by the section's own CMS badge (Landing Page Setup →
            Testimonials → badge). */}
        {data?.badge && (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/60 text-emerald-800 text-xs font-bold mb-4 shadow-2xs">
            <span>{data.badge}</span>
          </div>
        )}
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
          {data?.title || "See what our users say about us"}
        </h2>
      </div>

      {/* Marquee Container Row 1 (Scrolling Left) */}
      <div className="relative w-full overflow-hidden mb-6 py-2">
        <div className="flex animate-marquee-left hover:[animation-play-state:paused] pointer-events-auto">
          {marqueeRow1.map((item, idx) => (
            <TestimonialCard key={`row1-${idx}`} item={item} />
          ))}
        </div>
      </div>

      {/* Marquee Container Row 2 (Scrolling Right) — omitted entirely below four
          testimonials, so the section does not reserve vertical space for an
          empty second strip. */}
      {marqueeRow2.length > 0 && (
        <div className="relative w-full overflow-hidden py-2">
          <div className="flex animate-marquee-right hover:[animation-play-state:paused] pointer-events-auto">
            {marqueeRow2.map((item, idx) => (
              <TestimonialCard key={`row2-${idx}`} item={item} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default Testimonial;
