const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect('mongodb+srv://viper_db_user:ViperStore2026Db@miniprojectcluster.zcsd9bv.mongodb.net/coderoom?retryWrites=true&w=majority&appName=MiniProjectCluster');

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;