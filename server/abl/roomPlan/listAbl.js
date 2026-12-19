const Ajv = require("ajv");
const addFormats = require("ajv-formats").default;
const ajv = new Ajv();
addFormats(ajv);

const roomPlanDao = require("../../dao/room-plan-dao.js");
const roomDao = require("../../dao/room-dao.js");

const schema = {
  type: "object",
  properties: {
    date: { type: "string", format: "date" },
  },
  required: [],
  additionalProperties: false,
};

async function ListAbl(req, res) {
  try {
    // get request query or body
    const filter = (req.query?.date ? req.query : req.body) ?? {};

    // validate input
    const valid = ajv.validate(schema, filter);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    const roomPlanList = roomPlanDao.list(filter);

    // get room map
    const roomMap = roomDao.getRoomMap();

    // return properly filled dtoOut
    res.json({ itemList: roomPlanList, roomMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = ListAbl;