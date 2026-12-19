const roomDao = require("../../dao/room-dao.js");

async function ListAbl(req, res) {
  try {
    const roomList = roomDao.list();
    res.json({ itemList: roomList });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = ListAbl;