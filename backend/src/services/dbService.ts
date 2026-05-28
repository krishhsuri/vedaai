import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { isUsingMemoryDb } from '../lib/mongodb';
import { Assignment } from '../models/Assignment';
import { Group } from '../models/Group';
import { GeneratedPaper } from '../models/GeneratedPaper';

const DATA_DIR = path.join(process.cwd(), 'data');

// Helper to load data from JSON files
function loadLocalData<T>(fileName: string, defaultVal: T): T {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const filePath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultVal, null, 2));
    return defaultVal;
  }
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content) as T;
  } catch (err) {
    console.error(`Error reading file database ${fileName}:`, err);
    return defaultVal;
  }
}

// Helper to save data to JSON files
function saveLocalData<T>(fileName: string, data: T): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const filePath = path.join(DATA_DIR, fileName);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing file database ${fileName}:`, err);
  }
}

export const dbService = {
  // ── Assignments ─────────────────────────────────────────────────────────────
  async getAssignments() {
    if (!isUsingMemoryDb()) {
      return Assignment.find().sort({ createdAt: -1 }).lean();
    }
    return loadLocalData<any[]>('assignments.json', []);
  },

  async getAssignmentById(id: string) {
    if (!isUsingMemoryDb()) {
      return Assignment.findById(id).lean();
    }
    const assignments = loadLocalData<any[]>('assignments.json', []);
    return assignments.find((a) => a._id === id) || null;
  },

  async createAssignment(data: any) {
    if (!isUsingMemoryDb()) {
      return Assignment.create(data);
    }
    const assignments = loadLocalData<any[]>('assignments.json', []);
    const newAssignment = {
      ...data,
      _id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    assignments.unshift(newAssignment);
    saveLocalData('assignments.json', assignments);
    return newAssignment;
  },

  async updateAssignment(id: string, updates: any) {
    if (!isUsingMemoryDb()) {
      return Assignment.findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const assignments = loadLocalData<any[]>('assignments.json', []);
    const index = assignments.findIndex((a) => a._id === id);
    if (index === -1) return null;
    assignments[index] = {
      ...assignments[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveLocalData('assignments.json', assignments);
    return assignments[index];
  },

  async deleteAssignment(id: string) {
    if (!isUsingMemoryDb()) {
      await Assignment.findByIdAndDelete(id);
      return;
    }
    let assignments = loadLocalData<any[]>('assignments.json', []);
    assignments = assignments.filter((a) => a._id !== id);
    saveLocalData('assignments.json', assignments);
  },

  // ── Groups ──────────────────────────────────────────────────────────────────
  async getGroups() {
    if (!isUsingMemoryDb()) {
      return Group.find().sort({ createdAt: -1 }).lean();
    }
    return loadLocalData<any[]>('groups.json', []);
  },

  async getGroupById(id: string) {
    if (!isUsingMemoryDb()) {
      return Group.findById(id).lean();
    }
    const groups = loadLocalData<any[]>('groups.json', []);
    return groups.find((g) => g._id === id) || null;
  },

  async createGroup(data: any) {
    if (!isUsingMemoryDb()) {
      return Group.create(data);
    }
    const groups = loadLocalData<any[]>('groups.json', []);
    const newGroup = {
      ...data,
      _id: uuidv4(),
      students: data.students || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    groups.unshift(newGroup);
    saveLocalData('groups.json', groups);
    return newGroup;
  },

  async updateGroup(id: string, updates: any) {
    if (!isUsingMemoryDb()) {
      return Group.findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const groups = loadLocalData<any[]>('groups.json', []);
    const index = groups.findIndex((g) => g._id === id);
    if (index === -1) return null;
    groups[index] = {
      ...groups[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveLocalData('groups.json', groups);
    return groups[index];
  },

  async deleteGroup(id: string) {
    if (!isUsingMemoryDb()) {
      await Group.findByIdAndDelete(id);
      return;
    }
    let groups = loadLocalData<any[]>('groups.json', []);
    groups = groups.filter((g) => g._id !== id);
    saveLocalData('groups.json', groups);
  },

  async addStudentToGroup(groupId: string, student: { name: string; rollNumber: string }) {
    if (!isUsingMemoryDb()) {
      return Group.findByIdAndUpdate(
        groupId,
        { $push: { students: student } },
        { new: true }
      ).lean();
    }
    const groups = loadLocalData<any[]>('groups.json', []);
    const index = groups.findIndex((g) => g._id === groupId);
    if (index === -1) return null;
    if (!groups[index].students) groups[index].students = [];
    groups[index].students.push(student);
    groups[index].updatedAt = new Date().toISOString();
    saveLocalData('groups.json', groups);
    return groups[index];
  },

  async removeStudentFromGroup(groupId: string, rollNumber: string) {
    if (!isUsingMemoryDb()) {
      return Group.findByIdAndUpdate(
        groupId,
        { $pull: { students: { rollNumber } } },
        { new: true }
      ).lean();
    }
    const groups = loadLocalData<any[]>('groups.json', []);
    const index = groups.findIndex((g) => g._id === groupId);
    if (index === -1) return null;
    if (groups[index].students) {
      groups[index].students = groups[index].students.filter(
        (s: any) => s.rollNumber !== rollNumber
      );
    }
    groups[index].updatedAt = new Date().toISOString();
    saveLocalData('groups.json', groups);
    return groups[index];
  },

  // ── Generated Papers ───────────────────────────────────────────────────────
  async getPaperByAssignmentId(assignmentId: string) {
    if (!isUsingMemoryDb()) {
      return GeneratedPaper.findOne({ assignmentId }).lean();
    }
    const papers = loadLocalData<any[]>('papers.json', []);
    return papers.find((p) => p.assignmentId === assignmentId) || null;
  },

  async savePaper(paperData: any) {
    if (!isUsingMemoryDb()) {
      return GeneratedPaper.findOneAndUpdate(
        { assignmentId: paperData.assignmentId },
        paperData,
        { upsert: true, new: true }
      ).lean();
    }
    const papers = loadLocalData<any[]>('papers.json', []);
    const index = papers.findIndex((p) => p.assignmentId === paperData.assignmentId);
    const savedPaper = {
      ...paperData,
      _id: index === -1 ? uuidv4() : papers[index]._id,
      generatedAt: new Date().toISOString(),
    };
    if (index === -1) {
      papers.push(savedPaper);
    } else {
      papers[index] = savedPaper;
    }
    saveLocalData('papers.json', papers);
    return savedPaper;
  },

  async deletePaperByAssignmentId(assignmentId: string) {
    if (!isUsingMemoryDb()) {
      await GeneratedPaper.findOneAndDelete({ assignmentId });
      return;
    }
    let papers = loadLocalData<any[]>('papers.json', []);
    papers = papers.filter((p) => p.assignmentId !== assignmentId);
    saveLocalData('papers.json', papers);
  },
};
