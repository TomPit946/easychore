const express = require("express");
const app = express();
const port = 3000;

app.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.url);
  next();
});

const roomController = require("./controllers/room-controller");

app.use(express.json()); // podpora pro application/json
app.use(express.urlencoded({ extended: true })); // podpora pro application/x-www-form-urlencoded

app.get("/", (req, res) => {
  res.send("EasyChore.");
});

app.use("/room", roomController);

app.post("/roomPlan/create", (req, res) => {
  res.send({});
});

app.get("/roomPlan/get", (req, res) => {
  res.send({});
});

// app.post("/roomPlan/update", (req, res) => {
//   res.send({});
// });

app.post("/roomPlan/delete", (req, res) => {
  res.send({});
});

app.get("/roomPlan/list", (req, res) => {
  res.send({});
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});