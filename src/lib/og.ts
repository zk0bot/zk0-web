import { absoluteUrl } from "@/lib/site";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const TWITTER_SITE = "@ivelini";
export const TWITTER_CREATOR = "@ivelini";

export const PAGE_OG_IMAGE: Record<string, string> = {
  "/": "/assets/og/home-og.png",
  "/agents/": "/assets/og/network-og.png",
  "/crew/": "/assets/og/network-og.png",
  "/evidence/": "/assets/og/network-og.png",
  "/insights/": "/assets/og/insights-og.png",
  "/field-notes/": "/assets/og/insights-og.png",
  "/privacy/": "/assets/og/home-og.png",
  "/throw-the-leader-arm-away/":
    "/docs/images/throw-the-leader-arm-away/linkedin-og-1200x630-zk0.jpg",
  "/frontier-models-became-robot-teachers/":
    "/assets/og/frontier-models-og.png",
  "/open-source-robotics-simulators-physics-engines-object-libraries/":
    "/assets/og/simulators-og.png",
  "/the-week-our-training-box-died-three-times/":
    "/assets/og/training-box-og.png",
};

export function socialImages(imagePath: string) {
  return {
    openGraph: {
      images: [
        {
          url: absoluteUrl(imagePath),
          width: OG_WIDTH,
          height: OG_HEIGHT,
        },
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      site: TWITTER_SITE,
      creator: TWITTER_CREATOR,
      images: [absoluteUrl(imagePath)],
    },
  };
}
