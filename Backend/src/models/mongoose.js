const mongoose = require("mongoose");
const path = require("path");
mongoose.connection.on("connected", () => {
  console.log("Dataabase Connected!!");
});

mongoose.connection.on("reconnected", () => {
  console.log("Database Reconnected!!!");
});

mongoose.connection.on("disconnected", () => {
  console.log("Database Disconnected!!!");
});

mongoose.connection.on("error", (err) => {
  console.log("Database Error:", err);
});

mongoose.connection.on("close", () => {
  console.log("Database Closed!!!");
});

class MongoUtil {
  static newObjectId() {
    return new mongoose.Types.ObjectId();
  }

  static toObjectId(stringId) {
    return new mongoose.Types.ObjectId(stringId);
  }

  static isValidObjectId(id) {
    return mongoose.isValidObjectId(id);
  }
}

const initConnection = async () => {
    console.log("DEBUG: My Database URL is:", process.env.DB_URL);
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("Database connected Successefully !!!");
  } catch (err) {
    console.log("Error while connecting database", err.message);
    process.exit(1);
  }
};

module.exports = {
  initConnection,
  MongoUtil,
  mongoose,
};
