const admin = require("firebase-admin");
const { readFileSync } = require("fs");
const path = require("path");

// Load service account key
const serviceAccount = JSON.parse(
  readFileSync(path.join(__dirname, "serviceAccountKey.json"), "utf8")
);

// Khởi tạo Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
const db = admin.firestore();

const TS_TOKEN = "__ts__";
const AUTO_TOKEN = "__auto__";
const MAX_BATCH = 500;

// Hàm kiểm tra object
function isPlainObject(o) {
  return o && typeof o === "object" && !Array.isArray(o);
}

// Thay các giá trị đặc biệt (__ts__, ...)
function convertSpecialValues(data) {
  if (!isPlainObject(data)) return data;
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === TS_TOKEN) {
      out[k] = admin.firestore.FieldValue.serverTimestamp();
    } else if (isPlainObject(v)) {
      out[k] = convertSpecialValues(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

// Ghi nhiều document bằng batch
async function commitChunks(ops) {
  let i = 0;
  while (i < ops.length) {
    const batch = db.batch();
    const slice = ops.slice(i, i + MAX_BATCH);
    for (const { ref, data } of slice) batch.set(ref, data, { merge: false });
    await batch.commit();
    i += MAX_BATCH;
  }
}

// Hàm ghi collection đệ quy
async function writeCollection(colRef, colData, pendingOps) {
  for (const [docId, docBody] of Object.entries(colData)) {
    if (!isPlainObject(docBody)) {
      throw new Error(
        `Document body of ${colRef.path}/${docId} must be an object`
      );
    }

    const { _sub, ...fields } = docBody;

    const ref = docId === AUTO_TOKEN ? colRef.doc() : colRef.doc(docId);
    const data = convertSpecialValues(fields);

    pendingOps.push({ ref, data });

    if (_sub && isPlainObject(_sub)) {
      for (const [subName, subData] of Object.entries(_sub)) {
        await writeCollection(ref.collection(subName), subData, pendingOps);
      }
    }
  }
}

// Main
async function main() {
  const raw = JSON.parse(
    readFileSync(path.join(__dirname, "seed.json"), "utf8")
  );

  const ops = [];
  for (const [rootColName, rootColData] of Object.entries(raw)) {
    await writeCollection(db.collection(rootColName), rootColData, ops);
  }

  console.log(`Prepared ${ops.length} writes… committing in chunks of ${MAX_BATCH}`);
  await commitChunks(ops);
  console.log("✅ Done seeding Firestore!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
