import { permanentRedirect } from "next/navigation";

// 308 rather than `redirect()`'s 307, for the same reason as /register: the move
// is permanent, so the inbound link should pass its signal to /auth/register.
export default function SignUpPage() {
  permanentRedirect("/auth/register");
}
