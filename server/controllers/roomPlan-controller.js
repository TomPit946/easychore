const express = require("express");
const router = express.Router();

const GetAbl = require("../abl/roomPlan/getAbl");
const ListAbl = require("../abl/roomPlan/listAbl");
const CreateAbl = require("../abl/roomPlan/createAbl");
const UpdateAbl = require("../abl/roomPlan/updateAbl");
const DeleteAbl = require("../abl/roomPlan/deleteAbl");

router.get("/get", GetAbl);
router.get("/list", ListAbl);
router.post("/create", CreateAbl);
router.post("/update", UpdateAbl);
router.post("/delete", DeleteAbl);

module.exports = router;