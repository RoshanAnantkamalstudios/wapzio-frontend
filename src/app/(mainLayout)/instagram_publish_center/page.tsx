"use client";

import InstagramPublishCenter from "@/src/components/social-automation/InstagramPublishCenter";
import ChannelRestriction from "@/src/shared/ChannelRestriction";


export default function InstagramPublishCenterPage() {
  return (
    <ChannelRestriction platform="instagram">
      <InstagramPublishCenter />
    </ChannelRestriction>
  );
}
