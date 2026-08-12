import Landing from "@/src/components/landing";
import SmoothScrollProvider from "@/src/components/providers/SmoothScrollProvider";

// The landing page is served at the site root, so visitors land on "/" rather than
// being bounced to "/landing". The old path 308-redirects here (see next.config.ts)
// so existing links and bookmarks keep working, and search engines see one canonical URL.
const page = () => {
  return (
    <SmoothScrollProvider>
      <Landing />
    </SmoothScrollProvider>
  );
};

export default page;
