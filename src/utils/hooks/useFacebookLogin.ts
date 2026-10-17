/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useState } from "react";
import { useFacebookReady } from "@/src/app/FacebookSDKProvider";
import { useConnectFacebookMutation } from "@/src/redux/api/facebookApi";
import { toast } from "sonner";

export const useFacebookLogin = (onFinish?: (data: any) => void) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const fbReady = useFacebookReady();
  const [connectFacebook] = useConnectFacebookMutation();

  const startLogin = useCallback(() => {
    if (!fbReady || !window.FB) {
      toast.error("Facebook SDK is not ready yet.");
      return;
    }

    setIsConnecting(true);

    window.FB.login(
      (res: any) => {
        if (res.authResponse?.accessToken) {
          const accessToken = res.authResponse.accessToken;
          const handleAuth = async () => {
            try {
              const response = await connectFacebook({ access_token: accessToken }).unwrap();
              toast.success(response.message || "Facebook connected successfully!");
              // The link itself succeeded but something behind it did not — the
              // ad accounts could not be read, or ads_read was unticked. Said
              // here, once, instead of leaving an Ads tab that is empty for a
              // reason the client cannot see.
              if ((response as any)?.warning) {
                toast.warning((response as any).warning, { duration: 10000 });
              }
              if (onFinish) {
                try {
                  onFinish(response);
                } catch (finishError) {
                  console.error("Error in onFinish callback:", finishError);
                }
              }
            } catch (error: any) {
              toast.error(error?.data?.error || "Failed to connect Facebook account.");
            } finally {
              setIsConnecting(false);
            }
          };
          handleAuth();
        } else {
          setIsConnecting(false);
          toast.error("Facebook login was cancelled or failed.");
        }
      },
      {
        // `pages_messaging` is what makes the Facebook tab of the inbox work at
        // all. Without it Meta refuses to subscribe a page to the `messages`
        // webhook field, never delivers a Messenger event, and rejects every
        // send with "Any of the ... or pages_messaging permission(s) must be
        // granted". It was missing from this list, which is why not one
        // Facebook message had ever been stored while WhatsApp and Instagram
        // (a separate Instagram Login with its own scopes) both worked.
        // `pages_manage_posts` is what the Publish Center's Facebook composer
        // needs to create a new Page post — without it every /feed, /photos and
        // /videos publish call is rejected. An already-connected Page keeps its
        // old grant until reconnected, so publishing stays blocked for it until
        // a Sync & Reconnect picks up this scope.
        scope: "email,public_profile,business_management,catalog_management,instagram_basic,ads_management,ads_read,leads_retrieval,pages_manage_ads,pages_manage_metadata,pages_read_engagement,pages_show_list,pages_manage_engagement,pages_manage_posts,pages_messaging,whatsapp_business_management,whatsapp_business_messaging",
        return_scopes: true,
        // Without this, Facebook silently re-issues the EXISTING grant: a user
        // who left a page unticked the first time is never shown the page
        // selector again, so "Sync & Reconnect" hands back a token with the same
        // page set and the missing page can never be added from here.
        auth_type: "rerequest",
      }
    );
  }, [fbReady, connectFacebook, onFinish]);

  return { startLogin, isConnecting, fbReady };
};
