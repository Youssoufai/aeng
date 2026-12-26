import "dotenv/config";
import retrieveKnowledge from "./services/retrieval.js";

const businessId = "95912d2d-745a-43bf-b081-eef4143db637";

const question = "Do you have affordable perfumes for men?";

try {
    const results = await retrieveKnowledge(question, businessId);

    console.log("\nRetrieved knowledge:\n");

    results.forEach((item, index) => {
        console.log(`Result ${index + 1}`);
        console.log("Content:", item.content);
        console.log("Distance:", item.distance);
        console.log("-------------------------");
    });
} catch (error) {
    console.error("Retrieval failed:", error.message);
}