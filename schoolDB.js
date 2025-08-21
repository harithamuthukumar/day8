// Import MongoDB client
const { MongoClient } = require("mongodb");

// MongoDB connection string (change if needed)
const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

// Database and collection
const dbName = "schoolDB";

async function main() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB");

    const db = client.db(dbName);
    const students = db.collection("students");

    // -------------------- CREATE --------------------
    await students.insertMany([
      { name: "Alice", rollNo: 101, department: "CSE", marks: 85 },
      { name: "Bob", rollNo: 102, department: "CSE", marks: 75 },
      { name: "Charlie", rollNo: 103, department: "ECE", marks: 90 },
      { name: "David", rollNo: 104, department: "ECE", marks: 60 },
      { name: "Eva", rollNo: 105, department: "ME", marks: 70 }
    ]);
    console.log("✅ Data inserted");

    // -------------------- READ --------------------
    const allStudents = await students.find().toArray();
    console.log("\n📌 All Students:");
    console.log(allStudents);

    // -------------------- UPDATE --------------------
    await students.updateOne(
      { rollNo: 102 },
      { $set: { marks: 80 } }
    );
    console.log("\n✅ Updated Bob’s marks");

    // -------------------- DELETE --------------------
    await students.deleteOne({ rollNo: 104 });
    console.log("\n✅ Deleted David");

    // -------------------- AGGREGATION --------------------
    const avgMarks = await students.aggregate([
      { $group: { _id: "$department", avgMarks: { $avg: "$marks" } } }
    ]).toArray();

    console.log("\n📊 Average Marks Per Department:");
    console.log(avgMarks);

  } catch (err) {
    console.error("❌ Error:", err);
  } finally {
    await client.close();
  }
}

main();