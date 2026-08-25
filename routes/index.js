const express = require('express');
const router = express.Router();

const indexController = require("../controllers/indexController");

router.get("/", indexController.index);
router.get("/resetReservation", indexController.resetReservation);
router.get("/reset", indexController.resetAll);
router.get("/makeSlots", indexController.makeSlots);
router.get("/reserve", indexController.reserveSlotGet);
router.get("/madeni", indexController.getMadeni);
router.get("/pay", indexController.payParkingFeesGet);
router.get("/reserves", indexController.getReserves);
router.get("/debt/:plate", indexController.onaDeni);
router.get("/records", indexController.showRecords);
router.get("/clearDebts", indexController.clearDebts);
router.get("/parkedCars/:car1/:car2/:car3", indexController.chargeParking);

module.exports = router;
