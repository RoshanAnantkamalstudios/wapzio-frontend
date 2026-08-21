import { permanentRedirect } from "next/navigation";

// `redirect()` answers 307 Temporary, which tells search engines the move may be
// undone and withholds the ranking signal from the destination. This alias is
// permanent — /auth/register is where the form lives — so it answers 308.
export default function RegisterPageAlias() {
  permanentRedirect("/auth/register");
}
