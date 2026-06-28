import { QUALITY_WEIGHT } from "./data.js";

const MIN_COVERAGE_FOR_RECOMMENDATION = 0.5;

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function getResultPrice(result) {
  return result.totalWithDelivery ?? result.subtotal;
}

function getMissingToMin(subtotal, minOrder) {
  return Math.max(0, round2(minOrder - subtotal));
}

function getAvgItemPrice(subtotal, found) {
  if (!found) return Infinity;
  return round2(subtotal / found);
}

function getCheapScore(result) {
  if (!result.coverageFound) return Infinity;

  const coverageRatio = Math.max(result.coverageRatio, 0.1);
  const avgPrice = result.avgItemPrice;

  /*
    לוגיקת DSS:
    לא מספיק להיות זול בסכום חלקי.
    חנות עם כיסוי נמוך מקבלת "עונש",
    כדי שמוצר אחד זול לא ינצח סל רחב יותר.
  */
  const coveragePenalty = 1 / coverageRatio;

  /*
    חנות שלא עומדת במינימום עדיין יכולה להופיע,
    אבל היא מקבלת עונש קטן בדירוג.
  */
  const minOrderPenalty = result.meetsMinOrder ? 1 : 1.15;

  return round2(avgPrice * coveragePenalty * minOrderPenalty);
}

function sortByCheapestSmart(a, b) {
  /*
    דירוג חכם:
    1. ניקוד מחיר־כיסוי
    2. כיסוי גבוה יותר
    3. מחיר כולל/חלקי נמוך יותר
  */
  if (a.cheapScore !== b.cheapScore) {
    return a.cheapScore - b.cheapScore;
  }

  if (a.coverageRatio !== b.coverageRatio) {
    return b.coverageRatio - a.coverageRatio;
  }

  return getResultPrice(a) - getResultPrice(b);
}

export function calculateComparisons(basketItems, stores) {
  const totalItems = basketItems.length;

  const results = stores.map(store => {
    let subtotal = 0;
    let found = 0;
    const missing = [];
    const available = [];

    for (const item of basketItems) {
      const pricePerUnit = store.prices[item.productId];

      if (typeof pricePerUnit === "number") {
        found += 1;
        subtotal += pricePerUnit * item.qty;

        available.push({
          productId: item.productId,
          qty: item.qty,
          pricePerUnit,
          lineTotal: round2(pricePerUnit * item.qty)
        });
      } else {
        missing.push(item.productId);
      }
    }

    subtotal = round2(subtotal);

    const coverageRatio = totalItems === 0 ? 0 : found / totalItems;
    const meetsMinOrder = subtotal >= store.minOrder;
    const missingToMin = getMissingToMin(subtotal, store.minOrder);
    const avgItemPrice = getAvgItemPrice(subtotal, found);

    const result = {
      storeId: store.id,
      storeName: store.name,
      quality: store.quality,
      qualityWeight: QUALITY_WEIGHT[store.quality] ?? 1,

      coverageFound: found,
      coverageTotal: totalItems,
      coverageRatio,

      subtotal,
      avgItemPrice,

      deliveryFee: store.deliveryFee,
      minOrder: store.minOrder,
      meetsMinOrder,
      missingToMin,

      totalWithDelivery: meetsMinOrder
        ? round2(subtotal + store.deliveryFee)
        : null,

      missing,
      available
    };

    return {
      ...result,
      cheapScore: getCheapScore(result)
    };
  });

  /*
    כלל חשוב:
    חנות שאין בה אף מוצר מהסל לא מוצגת בכלל.
  */
  return results
    .filter(result => result.coverageFound > 0)
    .sort(sortByCheapestSmart);
}

function pickOneStoreRecommendation(results) {
  const full = results.filter(r => r.coverageFound === r.coverageTotal);

  if (full.length === 0) {
    return {
      type: "none",
      reason: "אין חנות אחת שמכסה את כל הסל."
    };
  }

  full.sort((a, b) => getResultPrice(a) - getResultPrice(b));

  return {
    type: "store",
    storeId: full[0].storeId,
    label: "חנות אחת מומלצת",
    reason: "החנות נבחרה כי היא מכסה את כל מוצרי הסל במחיר הנמוך ביותר."
  };
}

function pickBestValueRecommendation(results) {
  if (!results.length) {
    return {
      type: "none",
      reason: "לא נמצאו חנויות עם מוצרים זמינים מתוך הסל."
    };
  }

  const prices = results.map(getResultPrice);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const norm = (p) => {
    if (maxPrice === minPrice) return 1;
    return 1 - (p - minPrice) / (maxPrice - minPrice);
  };

  const scored = results.map(r => {
    const price = getResultPrice(r);

    /*
      הכי משתלם:
      כיסוי חשוב מאוד,
      אחריו איכות,
      ואז מחיר.
    */
    const score =
      (r.coverageRatio * 0.5) +
      ((r.qualityWeight / 3) * 0.3) +
      (norm(price) * 0.2);

    return {
      ...r,
      score: round2(score)
    };
  });

  scored.sort((a, b) => b.score - a.score);

  return {
    type: "store",
    storeId: scored[0].storeId,
    label: "הכי משתלם",
    reason: "החנות נבחרה לפי שילוב של כיסוי סל, איכות ומחיר."
  };
}

function pickCheapestRecommendation(results) {
  const candidates = results.filter(r =>
    r.coverageFound > 0 &&
    r.coverageRatio >= MIN_COVERAGE_FOR_RECOMMENDATION
  );

  if (!candidates.length) {
    return {
      type: "none",
      reason: "לא נמצאה חנות עם כיסוי מספק כדי להמליץ עליה כהכי זולה."
    };
  }

  candidates.sort(sortByCheapestSmart);

  return {
    type: "store",
    storeId: candidates[0].storeId,
    label: "הכי זול",
    reason: `החנות נבחרה לפי יחס מחיר־כיסוי: מחיר טוב לצד כיסוי של ${candidates[0].coverageFound}/${candidates[0].coverageTotal} מוצרים.`
  };
}

export function pickRecommendation(results, mode) {
  if (!results.length) {
    return {
      type: "none",
      reason: "לא נמצאו חנויות שמחזיקות אפילו מוצר אחד מהסל."
    };
  }

  if (mode === "oneStore") {
    return pickOneStoreRecommendation(results);
  }

  if (mode === "bestValue") {
    return pickBestValueRecommendation(results);
  }

  return pickCheapestRecommendation(results);
}