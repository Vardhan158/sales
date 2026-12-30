const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const SuperAdmin = require('./models/SuperAdmin');
const NotificationRecord = require('./models/NotificationRecord');
const bcrypt = require('bcryptjs');

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/organizations', require('./routes/orgRoutes'));
app.use('/api/admins', require('./routes/adminRoutes'));
app.use('/api/config', require('./routes/configRoutes'));
app.use('/api/audit-logs', require('./routes/auditRoutes'));
app.use('/api/system', require('./routes/systemRoutes'));
app.use('/api/master-config', require('./routes/masterRoutes'));
app.use('/api/automation', require('./routes/automationRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/org-dashboard', require('./routes/orgDashboardRoutes'));
app.use('/api/departments-teams', require('./routes/departmentRoutes'));
app.use('/api/org-employees', require('./routes/employeeRoutes'));
app.use('/api/org-permissions', require('./routes/orgPermissionRoutes'));
app.use('/api/org-products', require('./routes/productRoutes'));

app.get('/', (req, res) => {
  res.send('KGS CRM Super Admin API is running...');
});

// Process scheduled and retry notifications on server restart
const processScheduledNotifications = async () => {
  try {
    const now = new Date();
    const pending = await NotificationRecord.find({
      status: 'Scheduled',
      scheduledAt: { $lte: now }
    });

    for (const notif of pending) {
      notif.status = 'Sent';
      await notif.save();
      console.log(`[Scheduled Job] Dispatched scheduled notification after backend restart: ${notif.title}`);
    }

    const retrying = await NotificationRecord.find({
      status: { $in: ['Failed', 'Retrying'] },
      retryCount: { $lt: 3 }
    });

    for (const notif of retrying) {
      notif.retryCount += 1;
      if (notif.retryCount <= notif.maxRetries) {
        notif.status = 'Sent';
        notif.blockingReason = '';
        await notif.save();
        console.log(`[Retry Job] Successfully retried notification (Attempt ${notif.retryCount}/3): ${notif.title}`);
      } else {
        notif.status = 'Failed';
        notif.blockingReason = 'Max retry attempts exceeded.';
        await notif.save();
      }
    }
  } catch (err) {
    console.error('Error processing scheduled notifications on startup:', err);
  }
};

const seedDatabase = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'superadmin@kgscrm.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'KgsAdmin@2025Secure!';
    const adminName = process.env.ADMIN_NAME || 'KGS Master Super Admin';

    let adminExists = await SuperAdmin.findOne({ email: adminEmail });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await SuperAdmin.create({
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: 'SuperAdmin',
      });
      console.log(`Default Super Admin initially provisioned: ${adminEmail}`);
    } else {
      console.log(`Super Admin account exists. Startup provisioning skipped (preserving application password changes).`);
    }

    await processScheduledNotifications();
  } catch (error) {
    console.error('Seeding error:', error);
  }
};

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await seedDatabase();
});
