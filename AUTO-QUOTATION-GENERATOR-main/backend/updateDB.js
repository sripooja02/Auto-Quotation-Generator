const mongoose = require('mongoose');

const MONGO_URL = 'mongodb://asmitha1902:realtimeproject123@ac-i4prfjg-shard-00-00.c9whgip.mongodb.net:27017,ac-i4prfjg-shard-00-01.c9whgip.mongodb.net:27017,ac-i4prfjg-shard-00-02.c9whgip.mongodb.net:27017/invoiceDB?ssl=true&replicaSet=atlas-b7dbxi-shard-0&authSource=admin&retryWrites=true&w=majority';

async function update() {
  await mongoose.connect(MONGO_URL);
  const db = mongoose.connection.db;
  
  // Find invoices that have 0 order_total_after_tax but have items total
  const invoices = await db.collection('invoices').find({status: 'Paid'}).toArray();
  
  for (const inv of invoices) {
    if (!inv.order_total_after_tax && inv.items && inv.items.length > 0) {
      const itemsTotal = inv.items.reduce((s, x) => s + (x.total || 0), 0);
      if (itemsTotal > 0) {
        await db.collection('invoices').updateOne(
          { _id: inv._id },
          { $set: { order_total_after_tax: itemsTotal, sub_total: itemsTotal } }
        );
        console.log(`Fixed invoice ${inv._id} - set total to ${itemsTotal}`);
      }
    }
  }
  
  console.log('Update finished');
  process.exit(0);
}

update().catch(console.error);
