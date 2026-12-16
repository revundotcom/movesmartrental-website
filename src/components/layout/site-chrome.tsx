import Script from 'next/script'
import { GoogleTagManager } from '@next/third-parties/google'

import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { MobileStickyCTA } from '@/components/layout/mobile-sticky-cta'
import { ScrollDepthTracker } from '@/components/tracking/scroll-depth-tracker'
import { LinkTracker } from '@/components/tracking/link-tracker'

/*
 * Everything a page of the website carries around its own content: the
 * navigation, the footer, the sticky call to action on a phone, the two
 * trackers and the live chat bubble.
 *
 * This used to sit in the root layout, which meant every route on the domain
 * had it, with no way of asking for a page without it. It lives here so that
 * the pages built to be framed inside somebody else's website can leave it
 * out while still sharing the same fonts, stylesheet and <html> element.
 *
 * Used by the (site) group's layout, and by the 404 page, which is answered
 * above the groups and so has to ask for the chrome itself.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      {process.env.NEXT_PUBLIC_GTM_ID && (
        <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
      )}
      <ScrollDepthTracker />
      <LinkTracker />
      <Header />
      {children}
      <MobileStickyCTA />
      <Footer />
      {/* Zoho SalesIQ live chat widget — Canadian region (.ca).
          Widget code (the `wc=` value) is provided by SalesIQ →
          Settings → Brands → Installation, set in
          NEXT_PUBLIC_SALESIQ_WIDGET_CODE. Both scripts injected at the end
          of the page, lazy-loaded so they never block first paint. */}
      {process.env.NEXT_PUBLIC_SALESIQ_WIDGET_CODE && (
        <>
          <Script id="salesiq-init" strategy="lazyOnload">
            {`window.$zoho=window.$zoho || {}; $zoho.salesiq=$zoho.salesiq||{ready:function(){}}`}
          </Script>
          <Script
            id="zsiqscript"
            strategy="lazyOnload"
            src={`https://salesiq.zohopublic.ca/widget?wc=${process.env.NEXT_PUBLIC_SALESIQ_WIDGET_CODE}`}
          />
        </>
      )}
    </>
  )
}
