/**
 * MO-9 rolled the label's letters on hover. Owner (2026-12-16): "I don't like it. Remove it." The label is now plain
 * text; the component stays so the menu, account link and home buttons keep their markup.
 */
export function Roll({ text }: { text: string }) {
  return <>{text}</>;
}
