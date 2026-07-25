package com.studyflow.app.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "subjects")
data class SubjectEntity(
    @PrimaryKey val id: String,
    val name: String,
    val color: String
)

@Entity(tableName = "tasks")
data class TaskEntity(
    @PrimaryKey val id: String,
    val title: String,
    val subjectId: String,
    val dueDate: String,
    val dueTime: String?,
    val priority: String, // "Low" | "Medium" | "High"
    val estimatedHours: Int,
    val estimatedMinutes: Int,
    val completed: Boolean,
    val completedAt: String?
)

@Entity(tableName = "sessions")
data class StudySessionEntity(
    @PrimaryKey val id: String,
    val subjectId: String,
    val taskId: String?,
    val durationMinutes: Int,
    val timestamp: String,
    val type: String // "focus" | "break"
)

@Entity(tableName = "alarms")
data class AlarmEntity(
    @PrimaryKey val id: String,
    val label: String,
    val time: String, // HH:mm
    val repeat: String, // "Once" | "Daily" | "Weekdays"
    val enabled: Boolean,
    val lastTriggeredDate: String?
)

@Entity(tableName = "pdfs")
data class UploadedPdfEntity(
    @PrimaryKey val id: String,
    val fileName: String,
    val extractedText: String,
    val uploadDate: String,
    val pageCount: Int
)

@Entity(tableName = "settings")
data class SettingsEntity(
    @PrimaryKey val id: Int = 1,
    val darkMode: Boolean,
    val dailyGoalHours: Float,
    val focusDurationMinutes: Int,
    val breakDurationMinutes: Int,
    val alarmSoundEnabled: Boolean
)

@Entity(tableName = "user_profile")
data class UserProfileEntity(
    @PrimaryKey val id: String,
    val name: String,
    val email: String,
    val studentId: String?,
    val gradeLevel: String?,
    val avatarUrl: String?,
    val isLoggedIn: Boolean
)
