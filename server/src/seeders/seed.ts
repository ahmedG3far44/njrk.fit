import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { env } from "../configs/env";
import Admin from "../models/admin.model";
import User, { type IUser } from "../models/user.model";
import { seedAdmins } from "./seedAdmin";

const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
};

const daysFromNow = (days: number): Date =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const buildProfile = (
  name: string,
  tier: "PRO" | "FAMILY",
): Partial<IUser> => ({
  name,
  age: 30,
  gender: "male",
  height: 178,
  weight: 82,
  weightUnit: "kg",
  heightUnit: "cm",
  religion: "muslim",
  goal: "lose_weight",
  targetWeight: 75,
  activityLevel: "moderate",
  fitnessGoals: "Build lean muscle and improve cardiovascular fitness",
  dietaryRestrictions: [],
  equipment: [],
  trainingProgram: "full_body",
  trainingDays: 3,
  onboardingCompleted: true,
  isEmailVerified: true,
  currentStreak: 12,
  longestStreak: 21,
  lastCheckInDate: new Date(),
  availableFreezes: 2,
  totalPoints: 340,
  pointsToRedeem: 80,
  estimatedSteps: 8200,
  estimatedSleepHours: 7.5,
  estimatedWaterMl: 2500,
  language: "en",
  preferences: {
    notifications: true,
    weeklySummary: true,
    mealReminders: true,
    autoGenerateMeals: false,
    isFasting: false,
    familyPlan: tier === "FAMILY",
    repeatMealsEveryDay: false,
  },
  subscription: {
    status: "active",
    subscriptionTier: tier,
    planTier: tier,
    currentPeriodEnd: daysFromNow(365),
    cancelAtPeriodEnd: false,
  },
});

const upsertDemoUser = async (
  email: string,
  password: string,
  profile: Partial<IUser>,
): Promise<IUser> => {
  const normalizedEmail = email.toLowerCase();
  const passwordHash = await hashPassword(password);
  const fields = { ...profile, passwordHash };

  let user = await User.findOne({ email: normalizedEmail });

  if (user) {
    Object.assign(user, fields);
    await user.save();
    console.log(`Demo user updated: ${normalizedEmail}`);
    return user;
  }

  user = await User.create({ email: normalizedEmail, ...fields });
  console.log(`Demo user created: ${normalizedEmail}`);
  return user;
};

export const seedDemoUsers = async () => {
  const demo = await upsertDemoUser(
    env.DEMO_USER_EMAIL,
    env.DEMO_USER_PASSWORD,
    buildProfile("Demo User", "PRO"),
  );

  const family = await upsertDemoUser(
    env.DEMO_FAMILY_EMAIL,
    env.DEMO_FAMILY_PASSWORD,
    buildProfile("Family Demo", "FAMILY"),
  );

  // Link the two accounts so family/leaderboard screens have real data.
  await User.findByIdAndUpdate(demo._id, {
    $addToSet: { familyMembers: family._id },
  });
  await User.findByIdAndUpdate(family._id, {
    $addToSet: { familyMembers: demo._id },
  });

  const adminCount = await Admin.countDocuments();
  console.log(`Demo users ready (${adminCount} admin account(s) present).`);
};

const runSeed = async () => {
  await mongoose.connect(env.MONGODB_URI);

  try {
    await seedAdmins();
    await seedDemoUsers();
  } finally {
    await mongoose.disconnect();
  }
};

runSeed()
  .then(() => {
    console.log("Seeding complete.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
