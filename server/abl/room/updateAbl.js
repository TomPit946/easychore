const Ajv = require("ajv");
const crypto = require("crypto");
const ajv = new Ajv();

const roomDao = require("../../dao/room-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string" },
    name: { type: "string", minLength: 1, maxLength: 15 },
    chores: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string", minLength: 1, maxLength: 100 },
        },
        required: ["name"],
        additionalProperties: false,
      },
      minItems: 1,
      maxItems: 20,
    },
  },
  required: ["id"],
  additionalProperties: false,
};

async function UpdateAbl(req, res) {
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

    if (room.name) {
      room.name = room.name.trim();
    }
    if (room.chores) {
      room.chores = room.chores.map((chore) => ({
        id: chore.id || crypto.randomBytes(8).toString("hex"),
        name: chore.name.trim(),
      }));
    }

    // update room in persistent storage
    const updatedRoom = roomDao.update(room);
    if (!updatedRoom) {
      res.status(404).json({
        code: "roomNotFound",
        message: `Room with id ${room.id} not found`,
      });
      return;
    }

    // return properly filled dtoOut
    res.json(updatedRoom);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = UpdateAbl;