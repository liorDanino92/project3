const express = require("express");
const router = express.Router();

const db = require("../db");

const {
  calculateComparisons,
  pickRecommendation
} = require("../services/comparisonService");

router.post("/compare", (req, res) => {
  const { basket, mode = "cheapest", city } = req.body;

  if (!basket || !Array.isArray(basket) || basket.length === 0) {
    return res.status(400).json({
      error: "Basket is required and must not be empty"
    });
  }
  // בדיקה שכל מוצר בסל תקין
  const invalidItem = basket.find(item => {
    return !item.id || !item.qty || Number(item.qty) <= 0;
  });

  if (invalidItem) {
    return res.status(400).json({
      error: "Each basket item must include id and qty greater than 0"
    });
  }
  
  const sql = `
    SELECT 
      s.id AS storeId,
      s.name AS storeName,
      s.areas,
      s.deliveryFee,
      s.minOrder,
      s.quality,
      sc.productId,
      sc.price
    FROM stores s
    JOIN StoreCatalog sc ON s.id = sc.storeId
   ${city ? "WHERE s.areas LIKE ?" : ""}
  `;

  const params = city ? [`%${city}%`] : [];

  db.query(sql, params, (err, rows) => {
    if (err) {
      console.error("DB query error:", err);
      return res.status(500).json({
        error: "Database error"
      });
    }

    if (!rows.length) {
      return res.status(404).json({
        error: "No stores found for the selected city"
     });
    }

    const storesMap = {};

    rows.forEach(row => {
      if (!storesMap[row.storeId]) {
        storesMap[row.storeId] = {
          id: row.storeId,
          name: row.storeName,
          city: row.areas,
          areas: row.areas,
          deliveryFee: Number(row.deliveryFee || 0),
          minOrder: Number(row.minOrder || 0),
          quality: row.quality,
          prices: {}
        };
      }

      storesMap[row.storeId].prices[row.productId] = Number(row.price);
    });

    const stores = Object.values(storesMap);

    const results = calculateComparisons(basket, stores);
    const recommendation = pickRecommendation(results, mode);

    res.json({
      success: true,
      checkedStores: stores.length,
      results,
      recommendation
    });
  });
});

module.exports = router;