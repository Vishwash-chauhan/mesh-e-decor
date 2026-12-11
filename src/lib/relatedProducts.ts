import { prisma } from "@/lib/prisma";

export function parseRelatedCodes(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .map((item) => String(item).trim().toUpperCase())
          .filter(Boolean)
      )
    );
  } catch {
    return [];
  }
}

/**
 * Keeps relatedProducts symmetrical across products:
 * if A lists B as a variant/related product, B also lists A.
 */
export async function syncBidirectionalRelatedProducts({
  currentCode,
  previousCodes,
  nextCodes,
  previousSelfCode,
}: {
  currentCode: string;
  previousCodes: string[];
  nextCodes: string[];
  previousSelfCode?: string;
}) {
  const selfCode = currentCode.trim().toUpperCase();
  const oldSelfCode = previousSelfCode ? previousSelfCode.trim().toUpperCase() : selfCode;

  const prevSet = new Set(previousCodes.map((c) => c.trim().toUpperCase()).filter(Boolean));
  const nextSet = new Set(nextCodes.map((c) => c.trim().toUpperCase()).filter(Boolean));

  const addedCodes = Array.from(nextSet).filter((c) => !prevSet.has(c) && c !== selfCode);
  const removedCodes = Array.from(prevSet).filter((c) => !nextSet.has(c) && c !== selfCode);
  const retainedCodes =
    oldSelfCode !== selfCode
      ? Array.from(nextSet).filter((c) => prevSet.has(c) && c !== selfCode)
      : [];

  const affectedCodes = Array.from(
    new Set([...addedCodes, ...removedCodes, ...retainedCodes])
  );

  if (affectedCodes.length === 0) return;

  const targets = await prisma.product.findMany({
    where: { code: { in: affectedCodes } },
    select: { id: true, code: true, relatedProducts: true },
  });

  await Promise.all(
    targets.map(async (target) => {
      const targetUpper = target.code.toUpperCase();
      const targetCodes = parseRelatedCodes(target.relatedProducts);
      let updatedCodes = targetCodes.filter((c) => c !== oldSelfCode && c !== selfCode);

      if (nextSet.has(targetUpper)) {
        const groupSiblings = Array.from(nextSet).filter(
          (c) => c !== targetUpper && c !== selfCode
        );
        updatedCodes = Array.from(
          new Set([...updatedCodes, selfCode, ...groupSiblings])
        );
      }

      if (
        updatedCodes.length !== targetCodes.length ||
        updatedCodes.some((c, idx) => c !== targetCodes[idx])
      ) {
        await prisma.product.update({
          where: { id: target.id },
          data: { relatedProducts: JSON.stringify(updatedCodes) },
        });
      }
    })
  );
}
