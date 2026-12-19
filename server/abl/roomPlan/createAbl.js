const Ajv = require("ajv");
const addFormats = require("ajv-formats").default;
const ajv = new Ajv();
addFormats(ajv);

const roomDao = require("../../dao/room-dao.js");
const roomPlanDao = require("../../dao/room-plan-dao.js");
const { getWeekStart } = require("../../calendar.js");

const schema = {
  type: "object",
  properties: {
    roomId: { type: "string" },
    date: { type: "string", format: "date" },
    responsible: { type: "string", maxLength: 15 },
    completedChores: {
      type: "array",
      items: { type: "string" },
      uniqueItems: true,
    },
  },
  required: ["roomId", "date"],
  additionalProperties: false,
};

async function CreateAbl(req, res) {
  try {
    let roomPlan = req.body;

    // validate input
    const valid = ajv.validate(schema, roomPlan);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    // check that the room exists
    const room = roomDao.get(roomPlan.roomId);
    if (!room) {
      res.status(400).json({
        code: "roomDoesNotExist",
        message: `Room with id ${roomPlan.roomId} does not exist`,
      });
      return;
    }

    // set default values
    roomPlan.responsible = (roomPlan.responsible ?? "").trim();
    roomPlan.completedChores = roomPlan.completedChores ?? [];

    // check that completed chores are chores of the room
    const choreIdList = room.chores.map((chore) => chore.id);
    const unknownChoreId = roomPlan.completedChores.find(
      (choreId) => !choreIdList.includes(choreId),
    );
    if (unknownChoreId) {
      res.status(400).json({
        code: "choreDoesNotExist",
        message: `Chore with id ${unknownChoreId} does not exist in the room`,
      });
      return;
    }

    // check that the room has no room plan in the week of the date
    const weekStart = getWeekStart(roomPlan.date);
    const planExists = roomPlanDao
      .listByRoomId(roomPlan.roomId)
      .some((item) => getWeekStart(item.date) === weekStart);
    if (planExists) {
      res.status(400).json({
        code: "roomPlanAlreadyExists",
        message: `Room plan for room ${roomPlan.roomId} and week starting ${weekStart} already exists`,
      });
      return;
    }

    // store room plan to persistent storage
    roomPlan = roomPlanDao.create(roomPlan);

    // add related room
    roomPlan.room = room;

    // return properly filled dtoOut
    res.json(roomPlan);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = CreateAbl;
