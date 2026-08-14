"use client";

import { Star } from "lucide-react";
import React from "react";
import Images from "../../shared/Image";
import { TestimonialProps } from "../../types/landingPage";

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <path d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" fill="#4285F4"/>
    <path d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.27v3.13C3.25 21.3 7.31 24 12 24z" fill="#34A853"/>
    <path d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.6H1.27C.46 8.23 0 10.06 0 12s.46 3.77 1.27 5.4l4.01-3.13z" fill="#FBBC05"/>
    <path d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.6l4.01 3.13c.95-2.83 3.6-4.98 6.72-4.98z" fill="#EA4335"/>
  </svg>
);

const defaultIndianTestimonialsRow1 = [
  {
    name: "Priya Patel",
    role: "Resident",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    comment: "I love how user-friendly this app is! Managing visitors from my phone is so smooth and I feel much more secure."
  },
  {
    name: "Amit Kumar",
    role: "Security Head",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    comment: "The gate pass management feature is brilliant. It makes our job at the main gate 10x faster and eliminates paperwork entirely."
  },
  {
    name: "Sneha Desai",
    role: "Treasurer",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    comment: "Real-time accounting has brought so much transparency to our society's finances. Highly recommend this platform to all!"
  },
  {
    name: "Vikram Singh",
    role: "Resident",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    comment: "Raising complaints is finally simple. The committee actually responds now because everything is tracked digitally."
  },
  {
    name: "Rahul Sharma",
    role: "Society Secretary",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    comment: "This app has been a lifesaver! Managing maintenance bills and visitor logs used to take hours, but now it's completely automated."
  },
  {
    name: "Pooja Sharma",
    role: "Resident",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    comment: "I love how easy it is to receive notices. Approving visitors is super fast and convenient!"
  }
];

const defaultIndianTestimonialsRow2 = [
  {
    name: "Anjali Mehta",
    role: "Homeowner",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    comment: "Paying maintenance bills used to be a hassle. Now it takes 2 minutes. The UI is very clean and easy to use."
  },
  {
    name: "Neha Gupta",
    role: "Committee Member",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    comment: "We tried other apps before, but this one is by far the best. Intuitive, fast, and covers every single society need."
  },
  {
    name: "Arjun Verma",
    role: "Resident",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    comment: "It's made scheduling amenities and checking notices a breeze. Absolutely love it. Best app for societies."
  },
  {
    name: "Kavita Rao",
    role: "Society Chairman",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&auto=format&fit=crop&q=80",
    comment: "Simple yet so powerful! I love how I can easily oversee the entire society operations at a glance from anywhere."
  },
  {
    name: "Suresh Raina",
    role: "Estate Manager",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    comment: "Efficient and reliable. The automation features have cut our manual work by 70%. Best investment for our complex."
  },
  {
    name: "Rohan Sharma",
    role: "Homeowner",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    comment: "Paying maintenance bills is hassle-free. Now it's 100% clean and fast. Very happy with the service."
  }
];

const TestimonialCard = ({ item }: { item: typeof defaultIndianTestimonialsRow1[0] }) => (
  <div className="w-[340px] sm:w-[380px] shrink-0 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between select-none mx-3">
    <div>
      {/* Top Bar: Stars + Google Badge */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1 text-amber-400">
          {[...Array(item.rating || 5)].map((_, i) => (
            <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
          ))}
        </div>
        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-600">
          <GoogleIcon />
          <span>Google Review</span>
        </div>
      </div>

      {/* Quote */}
      <p className="text-slate-700 italic leading-relaxed text-sm font-medium mb-6">
        &ldquo;{item.comment}&rdquo;
      </p>
    </div>

    {/* User Profile */}
    <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
      <Images
        src={item.avatar}
        alt={item.name}
        className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200"
        width={40}
        height={40}
        unoptimized
      />
      <div className="min-w-0">
        <h3 className="font-bold text-slate-900 text-sm leading-tight truncate">{item.name}</h3>
        <p className="text-xs text-slate-500 font-medium truncate">{item.role}</p>
      </div>
    </div>
  </div>
);

const Testimonial: React.FC<TestimonialProps> = ({ data }) => {
  // Combine custom seeded data if provided with default Indian testimonials
  const seededTestimonials = (data?.testimonials || [])
    .map((item: any) => item._id)
    .filter((item: any) => !!item && typeof item === "object")
    .map((item: any) => ({
      name: item.user_name || "Verified Customer",
      role: item.user_post || "Business User",
      rating: Math.round(item.rating || 5),
      avatar: item.user_image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      comment: item.description || "Excellent product and service!"
    }));

  const row1Data = seededTestimonials.length > 0
    ? [...seededTestimonials, ...defaultIndianTestimonialsRow1]
    : defaultIndianTestimonialsRow1;

  const row2Data = defaultIndianTestimonialsRow2;

  // Duplicate arrays for seamless marquee infinite loop
  const marqueeRow1 = [...row1Data, ...row1Data, ...row1Data];
  const marqueeRow2 = [...row2Data, ...row2Data, ...row2Data];

  return (
    <section id="testimonials" className="py-16 lg:py-24 bg-slate-50/60 overflow-hidden relative border-t border-slate-100">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[350px] bg-emerald-500/5 blur-[120px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/60 text-emerald-800 text-xs font-bold mb-4 shadow-2xs">
          <GoogleIcon />
          <span>4.9 / 5 Rating on Google Reviews</span>
        </div>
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

      {/* Marquee Container Row 2 (Scrolling Right) */}
      <div className="relative w-full overflow-hidden py-2">
        <div className="flex animate-marquee-right hover:[animation-play-state:paused] pointer-events-auto">
          {marqueeRow2.map((item, idx) => (
            <TestimonialCard key={`row2-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonial;
