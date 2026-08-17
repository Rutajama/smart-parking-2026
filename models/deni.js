const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const deniSchema = new Schema({
  amount: {
    type: Number,
    default: 0,
  },
  plateNumber: {
    type: String,
    default: "",
  },
});

module.exports = mongoose.model('deni', deniSchema);
