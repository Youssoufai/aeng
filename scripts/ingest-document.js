
import "dotenv/config";
import pool from "../config/db.js";
import generateEmbedding from "../services/embeddings.js";

const ingestDocument = async (documentId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Retrieve the document
        const result = await client.query(
            `SELECT id, business_id, raw_content
             FROM knowledge_documents
             WHERE id = $1`,
            [documentId]
        );

        if (result.rows.length === 0) {
            throw new Error("Document not found");
        }

        const document = result.rows[0];

        if (!document.raw_content?.trim()) {
            throw new Error("Document has no content");
        }

        // 2. Mark document as processing
        await client.query(
            `UPDATE knowledge_documents
             SET status = 'processing'
             WHERE id = $1`,
            [documentId]
        );

        // 3. Split content into paragraphs
        const chunks = document.raw_content
            .split(/\n\s*\n/)
            .map(text => text.trim())
            .filter(Boolean);

        // 4. Remove previous chunks (makes re-ingestion safe)
        await client.query(
            `DELETE FROM knowledge_chunks
             WHERE document_id = $1`,
            [documentId]
        );

        // 5. Generate embeddings and save chunks
        for (const [index, content] of chunks.entries()) {

            const embedding = await generateEmbedding(content);

            await client.query(
                `INSERT INTO knowledge_chunks
                    (document_id, chunk_index, content, embedding)
                 VALUES ($1, $2, $3, $4::vector)`,
                [
                    documentId,
                    index,
                    content,
                    JSON.stringify(embedding)
                ]
            );

            console.log(`Saved chunk ${index + 1}/${chunks.length}`);
        }

        // 6. Mark document as ready
        await client.query(
            `UPDATE knowledge_documents
             SET status = 'ready',
                 updated_at = NOW()
             WHERE id = $1`,
            [documentId]
        );

        await client.query("COMMIT");

        console.log("Document ingestion completed successfully.");

    } catch (error) {
        await client.query("ROLLBACK");

        // Record the failure outside the rolled-back transaction
        await pool.query(
            `UPDATE knowledge_documents
             SET status = 'failed',
                 updated_at = NOW()
             WHERE id = $1`,
            [documentId]
        );

        throw error;

    } finally {
        client.release();
    }
};

const documentId = process.argv[2];

if (!documentId) {
    console.error("Please provide a document ID.");
    process.exitCode = 1;
} else {
    try {
        await ingestDocument(documentId);
    } catch (error) {
        console.error("Ingestion failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}
