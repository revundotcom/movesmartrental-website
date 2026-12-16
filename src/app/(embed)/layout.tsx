/*
 * The pages built to be put inside somebody else's website as a frame.
 *
 * They share the root document — the same fonts, the same stylesheet — and
 * nothing else: no navigation, no footer, no sticky call to action, no
 * trackers, no chat bubble. A building's own website is paying for the page
 * the frame sits in, and none of that belongs to them.
 *
 * The two rules below undo the only marks the shared stylesheet leaves on the
 * page itself: the green dot grid it paints behind every page, and the solid
 * background. Without them the frame would show our background instead of
 * letting the host's own show through.
 */
export default function EmbedLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            body { background: transparent; }
            body::before { display: none; }
          `,
        }}
      />
      {children}
    </>
  )
}
