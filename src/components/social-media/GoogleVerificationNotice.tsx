"use client";

import { GOOGLE_APP_VERIFIED } from "@/src/constants/featureFlags";
import { ShieldAlert } from "lucide-react";

/**
 * Warns the client about Google's unverified-app screen BEFORE they click
 * Connect on YouTube.
 *
 * The screen itself cannot be suppressed — see GOOGLE_APP_VERIFIED. The only
 * thing in our control is whether the client meets a red warning naming an
 * unfamiliar developer with no idea it was coming. Told two seconds earlier,
 * the same screen is a step they follow; told nothing, it is a reason to stop
 * and doubt the product.
 *
 * So this says plainly that the screen appears, that it is expected, and the
 * exact two clicks — the wording matches what Google actually renders, because
 * a notice whose labels do not match the screen is worse than none at all.
 */
const GoogleVerificationNotice = () => {
  if (GOOGLE_APP_VERIFIED) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
      <div className="flex gap-3">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-500" />
        <div className="space-y-2 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200">
            Connecting YouTube? Google will show a warning screen first — this is expected.
          </p>
          <p className="text-amber-800 dark:text-amber-300/90">
            Our Google verification is still in review, so Google shows{" "}
            <span className="font-medium">&ldquo;Google hasn&rsquo;t verified this app&rdquo;</span> before
            it lets you continue. Your account is safe and nothing is shared until you approve the
            permissions on the next screen.
          </p>
          <div className="text-amber-800 dark:text-amber-300/90">
            <p className="mb-1 font-medium">To continue:</p>
            <ol className="list-decimal space-y-0.5 pl-5">
              <li>
                Click <span className="font-medium">Advanced</span> at the bottom left of the warning
              </li>
              <li>
                Click <span className="font-medium">Go to Wapzio CRM (unsafe)</span>
              </li>
              <li>Review the permissions and click Continue</li>
            </ol>
          </div>
          <p className="text-xs text-amber-700 dark:text-amber-400/80">
            Wapzio only ever uses this access to upload the videos you publish and to show which
            channel is connected. You can disconnect at any time, which deletes the stored access.
          </p>
        </div>
      </div>
    </div>
  );
};

export default GoogleVerificationNotice;
