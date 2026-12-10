import type { Transaction } from "@tiptap/pm/state";
import { AddMarkStep, RemoveMarkStep, ReplaceStep } from "@tiptap/pm/transform";

/**
 * 这批 transaction 是否只是「同一个文本块内的行内编辑」（打字、删字、加减 mark）。
 *
 * 这类编辑不会改变任何块的类型 / 属性 / 层级，appendTransaction 里做整篇文档扫描的
 * 守卫可以直接跳过，避免长文档每敲一个字都全量遍历。
 */
export function isInlineOnlyEdit(transactions: readonly Transaction[]): boolean {
  for (const tr of transactions) {
    for (let index = 0; index < tr.steps.length; index += 1) {
      const step = tr.steps[index];
      if (step instanceof AddMarkStep || step instanceof RemoveMarkStep) continue;
      if (!(step instanceof ReplaceStep)) return false;
      const { slice } = step;
      if (slice.openStart !== 0 || slice.openEnd !== 0) return false;
      let inlineOnly = true;
      slice.content.forEach((node) => {
        if (!node.isInline) inlineOnly = false;
      });
      if (!inlineOnly) return false;
      const doc = tr.docs[index];
      if (!doc) return false;
      const $from = doc.resolve(step.from);
      if (!$from.parent.isTextblock) return false;
      if (step.to !== step.from && !$from.sameParent(doc.resolve(step.to))) {
        return false;
      }
    }
  }
  return true;
}
