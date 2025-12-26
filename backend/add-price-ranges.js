const { db } = require('./dist/common/database');

const defaultPriceRanges = JSON.stringify([
  { label: "Under ₹ 5 Lakh", value: 500000 },
  { label: "Under ₹ 10 Lakh", value: 1000000 },
  { label: "Under ₹ 20 Lakh", value: 2000000 },
  { label: "Under ₹ 50 Lakh", value: 5000000 },
  { label: "Above ₹ 1 Crore", value: 10000000 }
]);

db.schema.hasColumn('settings', 'price_ranges')
  .then(hasColumn => {
    if (!hasColumn) {
      console.log('Adding price_ranges column...');
      return db.schema.table('settings', table => {
        table.text('price_ranges').defaultTo(defaultPriceRanges);
      }).then(() => {
        console.log('Column added successfully');
        // Update existing row
        return db('settings').update({ price_ranges: defaultPriceRanges });
      }).then(() => {
        console.log('Default price ranges set');
      });
    } else {
      console.log('Column already exists');
    }
  })
  .catch(err => {
    console.error('Error:', err);
  })
  .finally(() => {
    db.destroy();
  });
