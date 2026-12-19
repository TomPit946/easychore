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
    id: { type: "string", minLength: 32, maxLength: 32 },
    date: { type: "string", format: "date" },
    responsible: { type: "string", maxLength: 15 },
    completedChores: {
      type: "array",
      items: { type: "string" },
      uniqueItems: true,
    },
  },
  required: ["id"],
  additionalProperties: false,
};

async function UpdateAbl(req, res) {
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

    // load the room plan
    const currentRoomPlan = roomPlanDao.get(roomPlan.id);
    if (!currentRoomPlan) {
      res.status(404).json({
        code: "roomPlanNotFound",
        message: `Room plan ${roomPlan.id} not found`,
      });
      return;
    }

    // check that the room of the room plan exists
    const room = roomDao.get(currentRoomPlan.roomId);
    if (!room) {
      res.status(400).json({
        code: "roomDoesNotExist",
        message: `Room with id ${currentRoomPlan.roomId} does not exist`,
      });
      return;
    }

    if (roomPlan.responsible !== undefined) {
      roomPlan.responsible = roomPlan.responsible.trim();
    }

    // check that completed chores are chores of the room
    if (roomPlan.completedChores) {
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
    }

    // check that the room has no other room plan in the week of the date
    if (roomPlan.date) {
      const weekStart = getWeekStart(roomPlan.date);
      const planExists = roomPlanDao
        .listByRoomId(currentRoomPlan.roomId)
        .some(
          (item) =>
            item.id !== roomPlan.id && getWeekStart(item.date) === weekStart,
        );
      if (planExists) {
        res.status(400).json({
          code: "roomPlanAlreadyExists",
          message: `Room plan for room ${currentRoomPlan.roomId} and week starting ${weekStart} already exists`,
        });
        return;
      }
    }

    // update room plan in persistent storage
    const updatedRoomPlan = roomPlanDao.update(roomPlan);

    // add related room
    updatedRoomPlan.room = room;

    // return properly filled dtoOut
    res.json(updatedRoomPlan);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = UpdateAbl;
