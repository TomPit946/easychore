const Ajv = require("ajv");
const crypto = require("crypto");
const ajv = new Ajv();

const roomDao = require("../../dao/room-dao.js");
const roomPlanDao = require("../../dao/room-plan-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string", minLength: 32, maxLength: 32 },
    name: { type: "string", minLength: 1, maxLength: 15, pattern: "\\S" },
    chores: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string", minLength: 1, maxLength: 100, pattern: "\\S" },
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

      // check if room name is unique
      const nameTaken = roomDao
        .list()
        .some(
          (item) =>
            item.id !== room.id &&
            item.name.toLowerCase() === room.name.toLowerCase(),
        );
      if (nameTaken) {
        res.status(400).json({
          code: "roomNameAlreadyExists",
          message: `room with name ${room.name} already exists`,
        });
        return;
      }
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

    // remove deleted chores from completed chores of the room plans
    if (room.chores) {
      const choreIdList = updatedRoom.chores.map((chore) => chore.id);
      roomPlanDao.listByRoomId(updatedRoom.id).forEach((roomPlan) => {
        const completedChores = roomPlan.completedChores.filter((choreId) =>
          choreIdList.includes(choreId),
        );
        if (completedChores.length !== roomPlan.completedChores.length) {
          roomPlanDao.update({ id: roomPlan.id, completedChores });
        }
      });
    }

    // return properly filled dtoOut
    res.json(updatedRoom);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = UpdateAbl;