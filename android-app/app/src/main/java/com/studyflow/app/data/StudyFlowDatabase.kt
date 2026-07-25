package com.studyflow.app.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.DatabaseConfiguration
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase

@Database(
    entities = [
        SubjectEntity::class,
        TaskEntity::class,
        StudySessionEntity::class,
        AlarmEntity::class,
        UploadedPdfEntity::class,
        SettingsEntity::class,
        UserProfileEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class StudyFlowDatabase : RoomDatabase() {
    abstract fun dao(): StudyFlowDao

    companion object {
        @Volatile
        private var INSTANCE: StudyFlowDatabase? = null

        fun getDatabase(context: Context): StudyFlowDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    StudyFlowDatabase::class.java,
                    "studyflow_database"
                )
                .addCallback(DatabaseCallback())
                .build()
                INSTANCE = instance
                instance
            }
        }

        private class DatabaseCallback : RoomDatabase.Callback() {
            override fun onCreate(db: SupportSQLiteDatabase) {
                super.onCreate(db)
                // Insert initial subjects
                db.execSQL("INSERT INTO subjects (id, name, color) VALUES ('subj-1', 'General', 'bg-emerald-500 text-emerald-50 border-emerald-600')")
                db.execSQL("INSERT INTO subjects (id, name, color) VALUES ('subj-2', 'Mathematics', 'bg-indigo-500 text-indigo-50 border-indigo-600')")
                db.execSQL("INSERT INTO subjects (id, name, color) VALUES ('subj-3', 'Science', 'bg-amber-500 text-amber-50 border-amber-600')")

                // Insert initial default settings
                db.execSQL("INSERT INTO settings (id, darkMode, dailyGoalHours, focusDurationMinutes, breakDurationMinutes, alarmSoundEnabled) VALUES (1, 0, 3.5, 25, 5, 1)")
            }
        }
    }
}
