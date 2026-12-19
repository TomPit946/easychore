const express = require("express");
const router = express.Router();

const GetAbl = require("../abl/room/getAbl");
const ListAbl = require("../abl/room/listAbl");
const CreateAbl = require("../abl/room/createAbl");
const UpdateAbl = require("../abl/room/updateAbl");
const DeleteAbl = require("../abl/room/deleteAbl");

router.get("/get", GetAbl);
router.get("/list", ListAbl);
router.post("/create", CreateAbl);
router.post("/update", UpdateAbl);
router.post("/delete", DeleteAbl);

module.exports = router;