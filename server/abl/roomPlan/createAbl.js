const Ajv = require("ajv");
const crypto = require("crypto");
const ajv = new Ajv();

const roomDao = require("../../dao/room-dao.js");

const schema = {
  type: "object",
  properties: {
    name: { type: "string", minLength: 1, maxLength: 15, pattern: "\\S" },
    chores: {
      type: "array",
      items: { type: "string", minLength: 1, maxLength: 100, pattern: "\\S" },
      minItems: 1,
      maxItems: 20,
    },
  },
  required: ["name", "chores"],
  additionalProperties: false,
};

async function CreateAbl(req, res) {
  try {
    let room = req.body;

    // validate input
    const valid = ajv.validate(schema, room);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    room.name = room.name.trim();

    // check if room name is unique
    const nameTaken = roomDao
      .list()
      .some((item) => item.name.toLowerCase() === room.name.toLowerCase());
    if (nameTaken) {
      res.status(400).json({
        code: "roomNameAlreadyExists",
        message: `room with name ${room.name} already exists`,
      });
      return;
    }

    room.chores = room.chores.map((chore) => ({
      id: crypto.randomBytes(8).toString("hex"),
      name: chore.trim(),
    }));

    // store room to persistent storage
    room = roomDao.create(room);

    // return properly filled dtoOut
    res.json(room);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = CreateAbl;