/**
 * Migration: Add weekendDays field to UserSettings
 * 
 * This migration adds the weekendDays array field to all existing UserSettings documents.
 * The default value is [0, 6] which represents Sunday and Saturday.
 */

export const up = async (db) => {
  try {
    // Update all existing UserSettings documents to add the weekendDays field
    const result = await db.collection('usersettings').updateMany(
      { weekendDays: { $exists: false } },
      { 
        $set: { 
          weekendDays: [0, 6] // Default to Sunday (0) and Saturday (6)
        } 
      }
    );

    console.log(`Updated ${result.modifiedCount} UserSettings documents with weekendDays field`);
    return true;
  } catch (error) {
    console.error('Error adding weekendDays field to UserSettings:', error);
    return false;
  }
};

export const down = async (db) => {
  try {
    // Remove the weekendDays field from all UserSettings documents
    const result = await db.collection('usersettings').updateMany(
      {},
      { $unset: { weekendDays: "" } }
    );

    console.log(`Removed weekendDays field from ${result.modifiedCount} UserSettings documents`);
    return true;
  } catch (error) {
    console.error('Error removing weekendDays field from UserSettings:', error);
    return false;
  }
};

export const description = 'Add weekendDays field to UserSettings collection';
