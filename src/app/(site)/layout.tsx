import { SiteChrome } from '@/components/layout/site-chrome'

/*
 * The website proper. Every page in this group is served with the navigation,
 * the footer, the sticky call to action, the trackers and the chat bubble.
 *
 * The pages outside it — see the (embed) group — are the ones built to be put
 * inside somebody else's website as a frame, and carry none of that.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>
}
