"use client";

/**
 * Artwork behind an auth screen's side panel.
 *
 * The panel already paints a brand gradient on itself, and the headline,
 * description and feature tiles sit directly on that gradient with no card
 * behind them. Dropping a photograph in as the background would leave that
 * white text over whatever the photo happens to contain, so the same gradient
 * is painted again *over* the image as a scrim, at the opacity the super admin
 * picked. At 100 the panel looks exactly as it did before any image existed,
 * which is what makes this safe to add to every screen at once.
 *
 * Renders nothing without an image, so a panel with none is untouched.
 */
const AuthPanelBackdrop = ({
  imageUrl,
  overlay = 70,
  gradientClass,
}: {
  imageUrl?: string;
  overlay?: number;
  gradientClass: string;
}) => {
  if (!imageUrl) return null;

  const scrim = Math.min(100, Math.max(0, typeof overlay === "number" ? overlay : 70)) / 100;

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className={`absolute inset-0 ${gradientClass}`} style={{ opacity: scrim }} />
    </>
  );
};

export default AuthPanelBackdrop;
