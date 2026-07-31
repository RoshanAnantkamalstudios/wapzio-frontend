import Landing from "@/src/components/landing";
import SmoothScrollProvider from "@/src/components/providers/SmoothScrollProvider";

const page = () => {
  return (
    <SmoothScrollProvider>
      <Landing />
    </SmoothScrollProvider>
  );
};

export default page;
