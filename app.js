const express = require('express');
const bodyParser = require('body-parser');
var path = require('path');

const cookieParser = require('cookie-parser');
const {admin_auth} = require('./middleware/auth');

const indexRouter = require("./routes/index");

const indexController = require("./controllers/indexController");

const app = express();
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

const mongoose = require('mongoose');
mongoose.set('strictQuery', false);

app.use(bodyParser.urlencoded({
  extended: true
}));
app.use(bodyParser.json());
app.use(express.json());

var urlencodedParser = bodyParser.urlencoded( {extended: false});

app.post("/reserve", urlencodedParser, indexController.reserveSlonPost);
app.post("/pay", urlencodedParser, indexController.payParkingFeesPost);

mongoDB = "mongodb+srv://Geofrey:Geofrey1234@cluster0.wn8iyom.mongodb.net/smartParkingDB2026?retryWrites=true&w=majority";
// mongoDB = "mongodb://127.0.0.1:27017/smartParkingDB2026";

main().catch(err => console.log(err));

async function main() {
  await mongoose.connect(mongoDB);
}

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use("/", indexRouter);

module.exports = app;
