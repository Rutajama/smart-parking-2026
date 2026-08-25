const async = require('async');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const Slot = require("../models/slot");
const Deni = require("../models/deni");

exports.index = function(req, res) {
  res.render("index", {
    title: "Welcome To Smart Parking System!",
  });
};
exports.reserveSlotGet = async function(req, res) {
  let findResult = await Slot.find({parkedCar : "none", reservedCar : "none"});
  // console.log(`find result ${findResult}`)
  if(findResult.length === 0) {
    // console.log("found none");
    res.render("resultPage", {
      title: "Sorry! No slots are available for now",
    });
  }
  else {
    // console.log(`result length ${findResult.length}`);
    let availableSlots = "";
    for(let i = 0; i < findResult.length; i++) {
      availableSlots += `${findResult[i].slotNumber}`;
      if(i != findResult.length - 1) {
        availableSlots += ",    "
      }
      // console.log(`slot number ${findResult[i].slotNumber}`);
    }
    // console.log(availableSlots);
    res.render("reservationPage", {
      title: "Make Reservation",
      slots: availableSlots,
    });
  }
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
    let parkedCar = slotFindResult.parkedCar;
    if(reservedCar != "none") { //slot is already reserved
      return res.render("reservationPage", {
        title: "Reservation Failed. Slot already reserved.",
      });
    }
    if(parkedCar != "none") { //slot is already parked
      return res.render("reservationPage", {
        title: "Reservation Failed. Slot is occupied.",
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
async function clearReservation(slotNo) {
  console.log(`cleaering reservation for slot ${slotNo}`);
  let findResult = await Slot.updateOne({slotNumber: slotNo}, {reservedCar : "none"});

}
exports.chargeParking = async function(req, res) {
  try {
    let parkedCar1 = req.params.car1;
    let parkedCar2 = req.params.car2;
    let parkedCar3 = req.params.car3;

    let slotFindResult = await Slot.find();
    //charge slot 1
    if(parkedCar1.length > 2 & slotFindResult[0].reservedCar == "none") { //check data validity
      await Slot.findOneAndUpdate({slotNumber : 1}, {parkedCar : parkedCar1});
      let findResult = await Deni.findOne({plateNumber : parkedCar1});  //je ipo?
      if(parkedCar1 != "none") {
        if(findResult == null) {
          let newDeni = new Deni ({
            amount : 1000,
            plateNumber : parkedCar1,
          });
          newDeni.save();
        }
        else {
          let deniLilillopo = findResult.amount;
          let deniJipya = deniLilillopo + 1000;
          await Deni.findOneAndUpdate({plateNumber : parkedCar1}, {amount : deniJipya});
        }
      }
    }

    //charge slot 2
    if(parkedCar2.length > 2 & slotFindResult[1].reservedCar == "none") { //check data validity
      await Slot.findOneAndUpdate({slotNumber : 2}, {parkedCar : parkedCar2});
      let findResult = await Deni.findOne({plateNumber : parkedCar2});  //je ipo?
      if(parkedCar2 != "none") {
        if(findResult == null & parkedCar2 != "none") {
          let newDeni = new Deni ({
            amount : 1000,
            plateNumber : parkedCar2,
          });
          newDeni.save();
        }
        else {
          let deniLilillopo = findResult.amount;
          let deniJipya = deniLilillopo + 1000;
          await Deni.findOneAndUpdate({plateNumber : parkedCar2}, {amount : deniJipya});
        }
      }
    }
    
    //charge slot 1
    if(parkedCar3.length > 2 & slotFindResult[2].reservedCar == "none") { //check data validity
      await Slot.findOneAndUpdate({slotNumber : 3}, {parkedCar : parkedCar3});
      let findResult = await Deni.findOne({plateNumber : parkedCar3});  //je ipo?
      if(parkedCar3 != "none") {
        if(findResult == null & parkedCar3 != "none") {
          let newDeni = new Deni ({
            amount : 1000,
            plateNumber : parkedCar3,
          });
          newDeni.save();
        }
        else {
          let deniLilillopo = findResult.amount;
          let deniJipya = deniLilillopo + 1000;
          await Deni.findOneAndUpdate({plateNumber : parkedCar3}, {amount : deniJipya});
        }
      }
    }

    return res.send("succes");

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
  let plate = req.params.plate;
  try {
    let findResult = await Deni.findOne({plateNumber : plate});

    if(findResult == null) {
      return res.send("search error or no result");
    }
    
    return res.send(`${findResult.amount}`);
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
    let findResult = await Deni.findOne({plateNumber : plateNo});
    if(findResult == null) {
      return res.render("resultPage", {
        title: "Invalid plate number",
      });
    }
    if(findResult.amount == amountInt) {
      await Deni.findOneAndUpdate({plateNumber : plateNo}, {amount : 0});
      return res.render("resultPage", {
        title: "Payment succesful",
      });
    }
    else {
      return res.render("resultPage", {
        title: "Incorrect amount. Try again",
      });
    }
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
    await Deni.deleteMany();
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
exports.showRecords = async function(req,res) {
  try {
    let findResult = await Deni.find({});
    return res.render(("records.pug"), {
      title: "All Records",
      recordsArray: findResult,
    });
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
}
exports.clearDebts = async function(req,res) {
  try {
    let findResult = await Deni.updateMany({}, {amount : 0});
    return res.render(("resultPage"), {
      title: "madeni yamefutwa",
    });
  }
  catch(error) {
    return res.status(401).send(error.message);
  }
}
