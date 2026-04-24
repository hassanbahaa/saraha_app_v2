import mongoose from "mongoose";
function connectDB() {
  mongoose
    .connect("mongodb://127.0.0.1:27017/saraha_app_v")
    .then(() => {
      console.log("Connected to MongoDB");
    })
    .catch((error) => {
      console.error("Error connecting to MongoDB:", error);
    });
}
export default connectDB;
