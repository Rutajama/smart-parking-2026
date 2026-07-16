const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const slotSchema = new Schema({
  slotNumber: {
    type: Number,
    required: true,
  },
  parkedCar: {
    type: String,
    default: "none",
  },
  reservedCar: {
    type: String,
    default: "none",
  },
  deni: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model('slot', slotSchema);
