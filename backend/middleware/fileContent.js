const mongoose = require('mongoose');

// Without a database, the site is served read-only from the files in seeds/.
const load = (name) => require(`../seeds/${name}.json`)
    .map((item, i) => ({ _id: `${name}-${i + 1}`, ...item }))
    .reverse(); // newest entries are added at the end of each file

const content = {
    journal: load('journal'),
    verses: load('verses'),
    art: load('art'),
};

module.exports = (req, res, next) => {
    if (mongoose.connection.readyState === 1) return next();

    const [section, id] = req.path.split('/').filter(Boolean);
    if (!content[section]) return next();

    if (req.method !== 'GET') {
        return res.status(503).json({ message: 'No database connected. Edit the files in backend/seeds to change content.' });
    }
    if (!id) return res.json(content[section]);

    const item = content[section].find((entry) => entry._id === id);
    return item ? res.json(item) : res.status(404).json({ message: 'Entry not found' });
};
