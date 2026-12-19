const Ajv = require("ajv");
const ajv = new Ajv();

const roomPlanDao = require("../../dao/room-plan-dao.js");
const roomDao = require("../../dao/room-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string", minLength: 32, maxLength: 32 },
  },
  required: ["id"],
  additionalProperties: false,
};

async function GetAbl(req, res) {
  try {
    // get request query or body
    const reqParams = req.query?.id ? req.query : req.body;

    // validate input
    const valid = ajv.validate(schema, reqParams);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    // read room plan by given id
    const roomPlan = roomPlanDao.get(reqParams.id);
    if (!roomPlan) {
      res.status(404).json({
        code: "roomPlanNotFound",
        message: `Room plan ${reqParams.id} not found`,
      });
      return;
    }

    // get related room
    const room = roomDao.get(roomPlan.roomId);
    roomPlan.room = room;

    // return properly filled dtoOut
    res.json(roomPlan);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = GetAbl;