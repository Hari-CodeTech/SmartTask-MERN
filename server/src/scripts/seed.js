const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const { Project } = require('../models/Project');
const { Task } = require('../models/Task');

const seedData = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB for seeding...');

    // Clear existing demo data for the demo user email if present
    const demoEmail = 'alex.intern@smarttask.dev';
    const existingUser = await User.findOne({ email: demoEmail });

    if (existingUser) {
      await Task.deleteMany({ createdBy: existingUser._id });
      await Project.deleteMany({ owner: existingUser._id });
      await User.deleteOne({ _id: existingUser._id });
    }

    const demoUser = await User.create({
      name: 'Alex Morgan',
      email: demoEmail,
      password: 'Password123!',
    });

    const now = new Date();
    const dayMs = 24 * 60 * 60 * 1000;

    const projects = await Project.create([
      {
        name: 'SmartTask Launch MVP',
        description: 'Core full-stack feature development, API testing, and deployment prep for the technical assessment.',
        status: 'active',
        color: '#3B82F6',
        dueDate: new Date(now.getTime() + 10 * dayMs),
        owner: demoUser._id,
      },
      {
        name: 'Marketing Website Redesign',
        description: 'Refresh landing page copy, responsive grid layouts, and customer testimonials.',
        status: 'active',
        color: '#10B981',
        dueDate: new Date(now.getTime() + 18 * dayMs),
        owner: demoUser._id,
      },
      {
        name: 'Q3 Engineering Onboarding',
        description: 'Documentation, local setup scripts, and starter templates for new interns.',
        status: 'on_hold',
        color: '#8B5CF6',
        dueDate: new Date(now.getTime() + 30 * dayMs),
        owner: demoUser._id,
      },
    ]);

    const [mvpProject, webProject, onboardingProject] = projects;

    await Task.create([
      {
        title: 'Design MongoDB schemas and indexes',
        description: 'Define User, Project, and Task models with ownership references.',
        project: mvpProject._id,
        createdBy: demoUser._id,
        assignee: demoUser._id,
        status: 'done',
        priority: 'high',
        dueDate: new Date(now.getTime() - 2 * dayMs),
        completedAt: new Date(now.getTime() - 2 * dayMs),
        tags: ['backend', 'mongodb'],
      },
      {
        title: 'Build JWT authentication middleware',
        description: 'Verify httpOnly cookies and Bearer tokens with role checks.',
        project: mvpProject._id,
        createdBy: demoUser._id,
        assignee: demoUser._id,
        status: 'in_review',
        priority: 'urgent',
        dueDate: new Date(now.getTime() + 1 * dayMs),
        tags: ['security', 'auth'],
      },
      {
        title: 'Implement Kanban board view in React',
        description: 'Group tasks into To Do, In Progress, In Review, and Done columns.',
        project: mvpProject._id,
        createdBy: demoUser._id,
        assignee: demoUser._id,
        status: 'in_progress',
        priority: 'high',
        dueDate: new Date(now.getTime() + 3 * dayMs),
        tags: ['frontend', 'ui'],
      },
      {
        title: 'Write Supertest integration tests',
        description: 'Verify CRUD, validation errors, and cross-user authorization.',
        project: mvpProject._id,
        createdBy: demoUser._id,
        assignee: demoUser._id,
        status: 'todo',
        priority: 'medium',
        dueDate: new Date(now.getTime() + 5 * dayMs),
        tags: ['testing'],
      },
      {
        title: 'Finalize hero illustration & CTA copy',
        description: 'Coordinate with design on updated product screenshots.',
        project: webProject._id,
        createdBy: demoUser._id,
        assignee: demoUser._id,
        status: 'todo',
        priority: 'high',
        dueDate: new Date(now.getTime() - 1 * dayMs), // intentionally overdue for demo
        tags: ['design', 'copy'],
      },
      {
        title: 'Audit mobile navigation drawer',
        description: 'Ensure keyboard focus trap and smooth responsive spacing.',
        project: webProject._id,
        createdBy: demoUser._id,
        assignee: demoUser._id,
        status: 'in_progress',
        priority: 'medium',
        dueDate: new Date(now.getTime() + 4 * dayMs),
        tags: ['a11y', 'responsive'],
      },
      {
        title: 'Document local .env setup steps',
        description: 'Add clear MongoDB Atlas and local connection instructions.',
        project: onboardingProject._id,
        createdBy: demoUser._id,
        assignee: demoUser._id,
        status: 'done',
        priority: 'low',
        dueDate: new Date(now.getTime() - 4 * dayMs),
        completedAt: new Date(now.getTime() - 3 * dayMs),
        tags: ['docs'],
      },
    ]);

    console.log('Seed completed successfully!');
    console.log('Demo Credentials:');
    console.log(`  Email:    ${demoEmail}`);
    console.log('  Password: Password123!');
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedData();
