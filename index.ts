import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { createServer } from "http";
import router from "./src/router/index";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(router);

const server = createServer(app);
const PORT = process.env.PORT;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
