const async = require('async');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const Admin = require("../models/slot");
const Data = require("../models/data");
const Settings = require("../models/settings");

exports.index = function(req, res) {
  res.render("index", {
    title: "Smart Parking System",
  });
};
exports.show_data = async (req, res) => {
  try {
    let dataResult = await Data.find({});
    let settingsResult = await Settings.findOne();
    
    if(dataResult.length == 0) {
      res.render("result_page", {
        title: "No data to show.",
      });
      return;
    }

    res.render("all_data", {
      data: dataResult,
      title: "All data",
      minAngle: settingsResult.minAngle,
    });
  }
  catch(err) {
    console.log(`show data error: ${err.message}`);
  }
};
exports.settings_get = function (req, res) {
  res.render("settings_form", {
    title: "Update minimum title angle",
  });
};
exports.settings_post = async (req, res) => {
  try {
    let setAngle = req.body.angle;

    await Settings.findOneAndUpdate({}, {minAngle: setAngle});
    res.render("result_page", {
      title: "Settings saved!",
    });
  }
  catch (err) {
    console.log(`settings error ${err.message}`);
  }
};
exports.clear_data = async (req, res) => {
  try {
    await Data.deleteMany();

    res.render("result_page", {
      title: "Data deleted successfully",
    });
  }
  catch (err) {
    console.log(`clear data error ${err.message}`);
  }
};
