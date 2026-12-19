const express = require("express");
const app = express();
const port = process.env.PORT || 3000;

const roomController = require("./controllers/room-controller");
const roomPlanController = require("./controllers/roomPlan-controller");

app.use(express.json()); // podpora pro application/json
app.use(express.urlencoded({ extended: true })); // podpora pro application/x-www-form-urlencoded

app.get("/", (req, res) => {
  res.send("EasyChore.");
});

app.use("/room", roomController);
app.use("/roomPlan", roomPlanController);

app.listen(port, () => {
  console.log(`EasyChore listening on port ${port}`);
});
