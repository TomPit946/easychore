const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const roomFolderPath = path.join(__dirname, "storage", "roomList");
fs.mkdirSync(roomFolderPath, { recursive: true });

// Method to read a room from a file
function get(roomId) {
  try {
    const filePath = path.join(roomFolderPath, `${roomId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToReadRoom", message: error.message };
  }
}

// Method to write a room to a file
function create(room) {
  try {
    room.id = crypto.randomBytes(16).toString("hex");
    const filePath = path.join(roomFolderPath, `${room.id}.json`);
    const fileData = JSON.stringify(room);
    fs.writeFileSync(filePath, fileData, "utf8");
    return room;
  } catch (error) {
    throw { code: "failedToCreateRoom", message: error.message };
  }
}

// Method to update room in a file
function update(room) {
  try {
    const currentRoom = get(room.id);
    if (!currentRoom) return null;

    const newRoom = { ...currentRoom, ...room };
    const filePath = path.join(roomFolderPath, `${room.id}.json`);
    const fileData = JSON.stringify(newRoom);
    fs.writeFileSync(filePath, fileData, "utf8");
    return newRoom;
  } catch (error) {
    throw { code: "failedToUpdateRoom", message: error.message };
  }
}

// Method to remove a room from a file
function remove(roomId) {
  try {
    const filePath = path.join(roomFolderPath, `${roomId}.json`);
    fs.unlinkSync(filePath);
    return {};
  } catch (error) {
    if (error.code === "ENOENT") {
      return {};
    }
    throw { code: "failedToRemoveRoom", message: error.message };
  }
}

// Method to list rooms in a folder
function list() {
  try {
    const files = fs
      .readdirSync(roomFolderPath)
      .filter((file) => file.endsWith(".json"));
    const roomList = files.map((file) => {
      const fileData = fs.readFileSync(path.join(roomFolderPath, file), "utf8");
      return JSON.parse(fileData);
    });
    return roomList;
  } catch (error) {
    throw { code: "failedToListRooms", message: error.message };
  }
}

// get roomMap
function getRoomMap() {
  const roomMap = {};
  const roomList = list();
  roomList.forEach((room) => {
    roomMap[room.id] = room;
  });
  return roomMap;
}

module.exports = {
  get,
  create,
  update,
  remove,
  list,
  getRoomMap,
};