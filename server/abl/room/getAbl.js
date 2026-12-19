const Ajv = require("ajv");
const ajv = new Ajv();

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

    // read room by given id
    const room = roomDao.get(reqParams.id);
    if (!room) {
      res.status(404).json({
        code: "roomNotFound",
        message: `Room with id ${reqParams.id} not found`,
      });
      return;
    }

    // return properly filled dtoOut
    res.json(room);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = GetAbl;