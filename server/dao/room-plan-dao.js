const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { getWeekStart, currentWeekStart } = require("../calendar");

const roomPlanFolderPath = path.join(__dirname, "storage", "roomPlanList");
fs.mkdirSync(roomPlanFolderPath, { recursive: true });

// Method to read a room plan from a file
function get(roomPlanId) {
  try {
    const filePath = path.join(roomPlanFolderPath, `${roomPlanId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToReadRoomPlan", message: error.message };
  }
}

// Method to write a room plan to a file
function create(roomPlan) {
  try {
    roomPlan.id = crypto.randomBytes(16).toString("hex");
    const filePath = path.join(roomPlanFolderPath, `${roomPlan.id}.json`);
    const fileData = JSON.stringify(roomPlan);
    fs.writeFileSync(filePath, fileData, "utf8");
    return roomPlan;
  } catch (error) {
    throw { code: "failedToCreateRoomPlan", message: error.message };
  }
}

// Method to update room plan in a file
function update(roomPlan) {
  try {
    const currentRoomPlan = get(roomPlan.id);
    if (!currentRoomPlan) return null;
    const newRoomPlan = { ...currentRoomPlan, ...roomPlan };
    const filePath = path.join(roomPlanFolderPath, `${roomPlan.id}.json`);
    const fileData = JSON.stringify(newRoomPlan);
    fs.writeFileSync(filePath, fileData, "utf8");
    return newRoomPlan;
  } catch (error) {
    throw { code: "failedToUpdateRoomPlan", message: error.message };
  }
}

// Method to remove a room plan from a file
function remove(roomPlanId) {
  try {
    const filePath = path.join(roomPlanFolderPath, `${roomPlanId}.json`);
    fs.unlinkSync(filePath);
    return {};
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw { code: "failedToRemoveRoomPlan", message: error.message };
  }
}

function readAll() {
  const files = fs
    .readdirSync(roomPlanFolderPath)
    .filter((file) => file.endsWith(".json"));
  return files.map((file) => {
    const fileData = fs.readFileSync(
      path.join(roomPlanFolderPath, file),
      "utf8",
    );
    return JSON.parse(fileData);
  });
}

// Method to list room plans of a week (week of filter.date, default current week)
function list(filter = {}) {
  try {
    const target = filter.date ? getWeekStart(filter.date) : currentWeekStart();
    return readAll()
      .filter((item) => getWeekStart(item.date) === target)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  } catch (error) {
    throw { code: "failedToListRoomPlans", message: error.message };
  }
}

// Method to list room plans by roomId
function listByRoomId(roomId) {
  try {
    return readAll().filter((item) => item.roomId === roomId);
  } catch (error) {
    throw { code: "failedToListRoomPlans", message: error.message };
  }
}

module.exports = {
  get,
  create,
  update,
  remove,
  list,
  listByRoomId,
};