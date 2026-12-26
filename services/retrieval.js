import pool from "../config/db.js";
import generateEmbedding from "./embeddings.js";

const retrieveKnowledge = async (question, businessId) => {
    const embedding = await generateEmbedding(question, "RETRIEVAL_QUERY");

    const result = await pool.query(
        `SELECT
            kc.content,
            kc.chunk_index,
            kc.embedding <=> $1::vector AS distance
         FROM knowledge_chunks kc
         JOIN knowledge_documents kd
            ON kd.id = kc.document_id
         WHERE kd.business_id = $2
            AND kd.status = 'ready'
         ORDER BY kc.embedding <=> $1::vector
         LIMIT 5`,
        [JSON.stringify(embedding), businessId]
    );

    return result.rows;
};

export default retrieveKnowledge;