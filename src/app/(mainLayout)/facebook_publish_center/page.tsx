"use client";

import PublishCenter from "@/src/components/social-automation/PublishCenter";
import ChannelRestriction from "@/src/shared/ChannelRestriction";


export default function FacebookPublishCenterPage() {
  return (
    <ChannelRestriction platform="facebook">
      <PublishCenter platform="facebook" />
    </ChannelRestriction>
  );
}
