"use client";

import PublishCenter from "@/src/components/social-automation/PublishCenter";
import ChannelRestriction from "@/src/shared/ChannelRestriction";


export default function InstagramPublishCenterPage() {
  return (
    <ChannelRestriction platform="instagram">
      <PublishCenter platform="instagram" />
    </ChannelRestriction>
  );
}
