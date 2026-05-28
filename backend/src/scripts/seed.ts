import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { Assignment } from '../models/Assignment';
import { Group } from '../models/Group';
import { GeneratedPaper } from '../models/GeneratedPaper';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vedaai';
const DATA_DIR = path.join(process.cwd(), 'data');

async function seed() {
  console.log('🌱 Starting MongoDB database seeding...');
  
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB at:', MONGODB_URI);
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB for seeding:', (err as Error).message);
    process.exit(1);
  }

  try {
    // 1. Seed Groups
    const groupsPath = path.join(DATA_DIR, 'groups.json');
    if (fs.existsSync(groupsPath)) {
      const groups = JSON.parse(fs.readFileSync(groupsPath, 'utf8'));
      await Group.deleteMany({});
      await Group.insertMany(groups);
      console.log(`✅ Seeded ${groups.length} groups into MongoDB`);
    } else {
      console.warn('⚠️ groups.json not found, skipping groups seeding.');
    }

    // 2. Seed Assignments
    const assignmentsPath = path.join(DATA_DIR, 'assignments.json');
    if (fs.existsSync(assignmentsPath)) {
      const assignments = JSON.parse(fs.readFileSync(assignmentsPath, 'utf8'));
      await Assignment.deleteMany({});
      await Assignment.insertMany(assignments);
      console.log(`✅ Seeded ${assignments.length} assignments into MongoDB`);
    } else {
      console.warn('⚠️ assignments.json not found, skipping assignments seeding.');
    }

    // 3. Seed Generated Papers
    const papersPath = path.join(DATA_DIR, 'papers.json');
    if (fs.existsSync(papersPath)) {
      const papers = JSON.parse(fs.readFileSync(papersPath, 'utf8'));
      await GeneratedPaper.deleteMany({});
      await GeneratedPaper.insertMany(papers);
      console.log(`✅ Seeded ${papers.length} generated papers into MongoDB`);
    } else {
      console.warn('⚠️ papers.json not found, skipping papers seeding.');
    }

    console.log('🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error during seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

seed();
