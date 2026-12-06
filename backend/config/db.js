import mongoose from "mongoose";

let cached = globalThis.mongooseConnection;

if (!cached) {
    cached = globalThis.mongooseConnection = {
        conn: null,
        promise: null,
    };
}

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing");
    }

    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
            maxPoolSize: 5,
        });
    }

    try {
        cached.conn = await cached.promise;

        console.log("MongoDB connected successfully");

        return cached.conn;
    } catch (error) {
        cached.promise = null;
        cached.conn = null;

        console.error("MongoDB connection error:", error.message);

        throw error;
    }
};

export default connectDB;