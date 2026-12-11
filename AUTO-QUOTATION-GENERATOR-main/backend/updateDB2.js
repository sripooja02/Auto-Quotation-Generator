const mongoose = require('mongoose');

const MONGO_URL = 'mongodb://asmitha1902:realtimeproject123@ac-i4prfjg-shard-00-00.c9whgip.mongodb.net:27017,ac-i4prfjg-shard-00-01.c9whgip.mongodb.net:27017,ac-i4prfjg-shard-00-02.c9whgip.mongodb.net:27017/invoiceDB?ssl=true&replicaSet=atlas-b7dbxi-shard-0&authSource=admin&retryWrites=true&w=majority';

async function update() {
  await mongoose.connect(MONGO_URL);
  const db = mongoose.connection.db;
  
  const invoices = await db.collection('invoices').find({}).toArray();
  
  for (const inv of invoices) {
    if (inv.items && inv.items.length > 0) {
      const subtotal = inv.items.reduce((s, x) => s + (x.total || 0), 0);
      const discount_percent = Number(inv.discount_percent || inv.discount) || 0;
      const tax_percent = Number(inv.tax_percent || inv.tax) || 0;
      const shipping = Number(inv.shipping) || 0;
      const removeTax = inv.remove_tax || inv.removeTax || false;

      const discountAmount = (subtotal * discount_percent) / 100;
      const taxAmount = removeTax ? 0 : ((subtotal - discountAmount) * tax_percent) / 100;

      const expectedTotal = Math.round((subtotal - discountAmount + shipping + taxAmount) * 100) / 100;

      if (inv.order_total_after_tax !== expectedTotal || inv.sub_total !== subtotal) {
        await db.collection('invoices').updateOne(
          { _id: inv._id },
          { $set: { order_total_after_tax: expectedTotal, sub_total: subtotal } }
        );
        console.log(`Updated invoice ${inv._id}: set order_total_after_tax to ${expectedTotal}`);
      }
    }
  }
  
  console.log('Update finished');
  process.exit(0);
}

update().catch(console.error);
