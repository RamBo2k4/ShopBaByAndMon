import mongoose from "mongoose";

const sourceUri =
  process.env.SOURCE_MONGODB_URI || "mongodb://127.0.0.1:27017/testDB";
const targetUri = process.env.TARGET_MONGODB_URI;

if (!targetUri) {
  throw new Error("Set TARGET_MONGODB_URI to the destination MongoDB URI.");
}

let source;
let target;

try {
  source = await mongoose.createConnection(sourceUri).asPromise();
  target = await mongoose.createConnection(targetUri).asPromise();

  for (const [collectionName, key] of [
    ["products", "id"],
    ["vouchers", "code"],
  ]) {
    const documents = await source.db
      .collection(collectionName)
      .find({}, { projection: { _id: 0, __v: 0 } })
      .toArray();

    if (documents.length === 0) {
      throw new Error(`Source collection "${collectionName}" is empty.`);
    }

    const operations = documents.map((document) => {
      if (document[key] === undefined || document[key] === null) {
        throw new Error(
          `Document in "${collectionName}" is missing key "${key}".`
        );
      }

      return {
        updateOne: {
          filter: { [key]: document[key] },
          update: { $setOnInsert: document },
          upsert: true,
        },
      };
    });

    const result = await target.db
      .collection(collectionName)
      .bulkWrite(operations, { ordered: true });

    console.log(
      `${collectionName}: copied ${documents.length}; inserted ${result.upsertedCount}; already existed ${result.matchedCount}.`
    );
  }
} finally {
  if (source) await source.close();
  if (target) await target.close();
}
