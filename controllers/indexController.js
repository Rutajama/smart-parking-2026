const async = require('async');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const Slot = require("../models/slot");
const Settings = require("../models/settings");

exports.index = function(req, res) {
  res.render("index", {
    title: "Welcome To Smart Parking System!",
  });
};
exports.reserveSlonGet = function(req, res) {
  res.render("reservationPage", {
    title: "Make Reservation",
  });
};
exports.reserveSlonPost = async function(req, res) {
  try {
    const {phoneNo, plateNo, slotNo} = req.body;
    
    if(slotNo != 1 & slotNo != 2 & slotNo != 3) {
      return res.render("reservationPage", {
        title: "Reservation Failed. Invalid slot. Try again.",
      });
    }
    //get a submitted slot
    let slotFindResult = await Slot.findOne({slotNumber : slotNo});
    let reservedCar = slotFindResult.reservedCar;
    if(reservedCar != "none") { //slot is already reserved
      return res.render("reservationPage", {
        title: "Reservation Failed. Slot already reserved.",
      });
    }
    //make reservation
    let updateResult = await Slot.updateOne({slotNumber: slotNo}, {reservedCar : plateNo});

    if(!updateResult.acknowledged) {
      return res.render("reservationPage", {
        title: "Server error. Try again.",
      });
    }
    else {
      setTimeout(clearReservation, 60000, slotNo);
      // setTimeout(clearReservation(slotNo), 60000);
      return res.render("reservationPage", {
        title: "Reservation succesful!",
      });
    }
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
};
// async function clearReservation() {
//   let slotNo = 1;
async function clearReservation(slotNo) {
  let findResult = await Slot.updateOne({slotNumber: slotNo}, {reservedCar : "none"});

}
exports.chargeParking = async function(req, res) {
  try {
    let parkedCar1 = req.params.car1;
    let parkedCar2 = req.params.car2;
    let parkedCar3 = req.params.car3;

    //first see if there is change in parked car and reset deni to 0
    let slotFindResult = await Slot.find({});
    if(slotFindResult[0].parkedCar != parkedCar1) { //update slot 1 deni to 0
      await Slot.findOneAndUpdate({slotNumber : 1}, {deni : 0});
    }
    if(slotFindResult[1].parkedCar != parkedCar2) { //update slot 2 deni to 0
      await Slot.findOneAndUpdate({slotNumber : 2}, {deni : 0});
    }
    if(slotFindResult[2].parkedCar != parkedCar3) { //update slot 3 deni to 0
      await Slot.findOneAndUpdate({slotNumber : 3}, {deni : 0});
    }

    //then update parked cars plate numbers
    await Slot.findOneAndUpdate({slotNumber : 1},{parkedCar: parkedCar1});
    await Slot.findOneAndUpdate({slotNumber : 2},{parkedCar: parkedCar2});
    await Slot.findOneAndUpdate({slotNumber : 3},{parkedCar: parkedCar3});

    //then increment charges
    let deniLililopo1;
    let deniLililopo2;
    let deniLililopo3;

    if(parkedCar1 != "none") {
      let slotFindResult1 =  await Slot.findOne({slotNumber : 1});
      if(slotFindResult1.reservedCar != parkedCar1) {
        deniLililopo1 = slotFindResult1.deni;
        await Slot.findOneAndUpdate({slotNumber : 1}, {deni : deniLililopo1 + 1000});
      }
    }
    if(parkedCar2 != "none") {
      let slotFindResult2 =  await Slot.findOne({slotNumber : 2});
      if(slotFindResult2.reservedCar != parkedCar2) {
        deniLililopo2 = slotFindResult2.deni
        await Slot.findOneAndUpdate({slotNumber : 2}, {deni : deniLililopo2 + 1000});
      }
    }
    if(parkedCar3 != "none") {
      let slotFindResult3 =  await Slot.findOne({slotNumber : 3});
      if(slotFindResult3.reservedCar != parkedCar3) {
        deniLililopo3 = slotFindResult3.deni
        await Slot.findOneAndUpdate({slotNumber : 3}, {deni : deniLililopo3 + 1000});
      }
    }

    // return res.send("success");
    res.redirect("/madeni");
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
};
exports.getMadeni = async function(req,res) {
  try {
    let findResult = await Slot.find();

    if(findResult.length == 0) {
      return res.send("search error");
    }
    let deni1 = findResult[0].deni;
    let deni2 = findResult[1].deni;
    let deni3 = findResult[2].deni;

    let madeni = [deni1, deni2, deni3];
    return res.send(`*${deni1},${deni2},${deni3}#`);
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
}
exports.onaDeni = async function(req,res) {
  try {
    let findResult = await Slot.findMany();

    if(findResult.length == 0) {
      return res.send("search error");
    }
    let deni1 = findResult[0].deni;
    let deni2 = findResult[1].deni;
    let deni3 = findResult[2].deni;

    let madeni = [deni1, deni2, deni3];
    return res.send(mdeni);
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
}
exports.payParkingFeesGet = function(req, res) {
  res.render("payFeesPage", {
    title: "Pay Parking Fees",
  });
};
exports.payParkingFeesPost = async function(req,res) {
  try {
    const {plateNo, phoneNo, amount} = req.body;
    let amountInt = parseInt(amount);
    // console.log(typeof amountInt);
    if(typeof amountInt  != "number") {
      return res.render("resultPage", {
        title: "Invalid amount",
      });
    }
    let findResult = await Slot.findOne({parkedCar : plateNo});
    if(findResult == null) {
      return res.render("resultPage", {
        title: "Invalid plate number",
      });
    }
    await Slot.findOneAndUpdate({parkedCar : plateNo}, {deni : 0});
    return res.render("resultPage", {
      title: "Payment succesful",
    });
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
}
exports.makeSlots = async function(req,res) {
  try {
    let newSlot1 = new Slot({
      slotNumber : 1,
    })
    let newSlot2 = new Slot({
      slotNumber : 2,
    })
    let newSlot3 = new Slot({
      slotNumber : 3,
    })
    await newSlot1.save();
    await newSlot2.save();
    await newSlot3.save();

    return res.send("slot create success");
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
}
exports.resetReservation = async function(req,res) {
  try {
    await Slot.updateMany({}, {reservedCar : ""});
    res.status(200).send("cleared");
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
}
exports.resetAll = async function(req,res) {
  try {
    await Slot.updateMany({}, {reservedCar : "none", deni : 0, parkedCar : "none"});
    res.status(200).send("cleared");
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
}
exports.getReserves = async function(req,res) {
  try {
    let findResult = await Slot.find({});
    let reserve1 = findResult[0].reservedCar;
    let reserve2 = findResult[1].reservedCar;
    let reserve3 = findResult[2].reservedCar;
    return res.status(200).send(`*${reserve1},${reserve2},${reserve3}#`);
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
}
