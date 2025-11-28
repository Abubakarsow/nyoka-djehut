const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, 'users.json');

// Initialize users file if it doesn't exist
if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
}

class FileStorage {
    static getUsers() {
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        return JSON.parse(data);
    }

    static saveUsers(users) {
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    }

    static findUserByEmail(email) {
        const users = this.getUsers();
        return users.find(u => u.email === email);
    }

    static findUserById(id) {
        const users = this.getUsers();
        return users.find(u => u.id === id);
    }

    static createUser(userData) {
        const users = this.getUsers();
        const newUser = {
            id: Date.now().toString(),
            ...userData,
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        this.saveUsers(users);
        return newUser;
    }

    static updateUser(id, updates) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            this.saveUsers(users);
            return users[index];
        }
        return null;
    }
}

module.exports = FileStorage;
