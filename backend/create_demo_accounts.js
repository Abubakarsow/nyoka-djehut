const bcrypt = require('bcryptjs');
const fs = require('fs');

async function createDemoAccounts() {
    const users = [
        {
            id: 'superadmin001',
            name: 'Abubakar Sow',
            email: 'abubakar@nyoka.com',
            password: await bcrypt.hash('admin123', 10),
            role: 'SuperAdmin',
            phone: '+23279056738',
            isPrimarySuperAdmin: true,
            isVerified: true,
            createdAt: new Date().toISOString()
        },
        {
            id: 'superadmin002',
            name: 'Lamarana Sow',
            email: 'lamarana@nyoka.com',
            password: await bcrypt.hash('admin123', 10),
            role: 'SuperAdmin',
            phone: '+23276123456',
            isPrimarySuperAdmin: false,
            isVerified: true,
            createdAt: new Date().toISOString()
        },
        {
            id: 'farmer001',
            name: 'Demo Farmer',
            email: 'farmer@demo.com',
            password: await bcrypt.hash('farmer123', 10),
            role: 'Farmer',
            phone: '+23277111222',
            isVerified: true,
            createdAt: new Date().toISOString()
        }
    ];

    fs.writeFileSync('./users.json', JSON.stringify(users, null, 2));
    console.log('Demo accounts created successfully!');
    console.log('\nLogin Credentials:');
    console.log('SuperAdmin (Primary): abubakar@nyoka.com / admin123');
    console.log('SuperAdmin (Secondary): lamarana@nyoka.com / admin123');
    console.log('Farmer: farmer@demo.com / farmer123');
}

createDemoAccounts();
