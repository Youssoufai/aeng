import express from "express";
import { chatRoute } from "./routes/routes.js";
const app = express();

app.use(express.json());
app.use(chatRoute);
app.get("/", (req, res) => {
    res.send("Hello World");
});
app.delete("/", (req, res) => {
    res.send("Hello World");
});
app.post("/", (req, res) => {
    res.send("Hello World");
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});