"use client";

import { PlayCircle } from "lucide-react";
import React, { useRef, useState } from "react";

interface PreviewVideoProps {
  src: string;
  poster?: string;
  iconSize?: number;
  iconClassName?: string;
}

// The feed previews used to render a bare <video> with a decorative play
// icon painted over it: no controls, no autoplay, nothing wired to the icon.
// The ad's first frame showed and that was all, which read as "the video is
// broken". This is a click-to-play player: the icon is the button, it hides
// while the video runs, and clicking again pauses. Sound is left on because
// the play is user-initiated, and an ad's audio is part of what is being
// previewed.
export const PreviewVideo: React.FC<PreviewVideoProps> = ({
  src,
  poster,
  iconSize = 48,
  iconClassName = "",
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {
        /* autoplay policy or decode error: leave the icon up */
      });
    } else {
      video.pause();
    }
  };

  return (
    <div
      className="w-full h-full relative cursor-pointer"
      onClick={toggle}
      role="button"
      aria-label={playing ? "Pause video" : "Play video"}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        className="w-full h-full object-cover"
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <PlayCircle
            className={`text-white opacity-80 drop-shadow ${iconClassName}`}
            size={iconSize}
          />
        </div>
      )}
    </div>
  );
};
