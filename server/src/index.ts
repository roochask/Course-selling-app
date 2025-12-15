import express from "express";
import cors from "cors";
import { adminRouter } from "./routes/adminRouter.js";
import { userRouter } from "./routes/userRouter.js";
import mongoose from "mongoose";
import { MONGO_URL } from "./config/index.js";

const app = express();
app.use(express.json());
app.use(cors());

app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/user", userRouter);

async function main() {
    if(!MONGO_URL) {
        throw new Error("Unable to connect to database. Please check environment variables");
    }
    await mongoose.connect(MONGO_URL);
    console.log("connected to db");
    app.listen(3000);
}

main();

