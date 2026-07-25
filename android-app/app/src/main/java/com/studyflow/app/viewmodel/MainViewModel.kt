package com.studyflow.app.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.studyflow.app.data.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.util.UUID

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val database = StudyFlowDatabase.getDatabase(application)
    private val dao = database.dao()

    val subjects: StateFlow<List<SubjectEntity>> = dao.getAllSubjects()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val tasks: StateFlow<List<TaskEntity>> = dao.getAllTasks()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val sessions: StateFlow<List<StudySessionEntity>> = dao.getAllSessions()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val alarms: StateFlow<List<AlarmEntity>> = dao.getAllAlarms()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val uploadedPdfs: StateFlow<List<UploadedPdfEntity>> = dao.getAllPdfs()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val settings: StateFlow<SettingsEntity?> = dao.getSettings()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    val userProfile: StateFlow<UserProfileEntity?> = dao.getUserProfile()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    // Current app state navigation tab
    var currentTab = MutableStateFlow("dashboard")

    // Active PDF ID selection
    var activePdfId = MutableStateFlow<String?>(null)

    // Alarm modal or triggered alarms state
    var activeTriggeredAlarm = MutableStateFlow<AlarmEntity?>(null)

    init {
        viewModelScope.launch {
            uploadedPdfs.collect { pdfs ->
                if (activePdfId.value == null && pdfs.isNotEmpty()) {
                    activePdfId.value = pdfs.first().id
                }
            }
        }
    }

    // Task Functions
    fun saveTask(
        id: String?,
        title: String,
        subjectId: String,
        dueDate: String,
        dueTime: String?,
        priority: String,
        estimatedHours: Int,
        estimatedMinutes: Int,
        completed: Boolean,
        completedAt: String?
    ) {
        viewModelScope.launch {
            val taskId = id ?: "task-${System.currentTimeMillis()}"
            val task = TaskEntity(
                id = taskId,
                title = title,
                subjectId = subjectId,
                dueDate = dueDate,
                dueTime = dueTime,
                priority = priority,
                estimatedHours = estimatedHours,
                estimatedMinutes = estimatedMinutes,
                completed = completed,
                completedAt = completedAt
            )
            dao.insertTask(task)
        }
    }

    fun toggleTask(taskId: String) {
        viewModelScope.launch {
            val currentTasks = tasks.value
            val task = currentTasks.find { it.id == taskId } ?: return@launch
            val updated = task.copy(
                completed = !task.completed,
                completedAt = if (!task.completed) java.time.Instant.now().toString() else null
            )
            dao.insertTask(updated)
        }
    }

    fun deleteTask(taskId: String) {
        viewModelScope.launch {
            dao.deleteTaskById(taskId)
        }
    }

    // Session Log Functions
    fun logSession(subjectId: String, taskId: String?, durationMinutes: Int, timestamp: String, type: String) {
        viewModelScope.launch {
            val session = StudySessionEntity(
                id = "session-${System.currentTimeMillis()}",
                subjectId = subjectId,
                taskId = taskId,
                durationMinutes = durationMinutes,
                timestamp = timestamp,
                type = type
            )
            dao.insertSession(session)
        }
    }

    // Alarm Functions
    fun addAlarm(label: String, time: String, repeat: String) {
        viewModelScope.launch {
            val alarm = AlarmEntity(
                id = "alarm-${System.currentTimeMillis()}",
                label = label,
                time = time,
                repeat = repeat,
                enabled = true,
                lastTriggeredDate = null
            )
            dao.insertAlarm(alarm)
        }
    }

    fun toggleAlarm(alarmId: String) {
        viewModelScope.launch {
            val currentAlarms = alarms.value
            val alarm = currentAlarms.find { it.id == alarmId } ?: return@launch
            dao.insertAlarm(alarm.copy(enabled = !alarm.enabled))
        }
    }

    fun deleteAlarm(alarmId: String) {
        viewModelScope.launch {
            dao.deleteAlarmById(alarmId)
        }
    }

    fun updateAlarm(alarm: AlarmEntity) {
        viewModelScope.launch {
            dao.insertAlarm(alarm)
        }
    }

    fun snoozeAlarm(triggeredAlarm: AlarmEntity) {
        viewModelScope.launch {
            val now = java.time.LocalTime.now().plusMinutes(5)
            val snoozedTime = String.format("%02d:%02d", now.hour, now.minute)
            val alarm = AlarmEntity(
                id = "snooze-${System.currentTimeMillis()}",
                label = "[Snoozed] ${triggeredAlarm.label}",
                time = snoozedTime,
                repeat = "Once",
                enabled = true,
                lastTriggeredDate = null
            )
            dao.insertAlarm(alarm)
            activeTriggeredAlarm.value = null
        }
    }

    // Subject Functions
    fun addSubject(name: String, color: String) {
        viewModelScope.launch {
            val subject = SubjectEntity(
                id = "subj-${System.currentTimeMillis()}",
                name = name,
                color = color
            )
            dao.insertSubject(subject)
        }
    }

    fun deleteSubject(subject: SubjectEntity) {
        viewModelScope.launch {
            if (subjects.value.size > 1) {
                dao.deleteSubject(subject)
            }
        }
    }

    // PDF Functions
    fun uploadPdf(fileName: String, text: String, pageCount: Int) {
        viewModelScope.launch {
            val pdf = UploadedPdfEntity(
                id = "pdf-${System.currentTimeMillis()}",
                fileName = fileName,
                extractedText = text,
                uploadDate = java.time.LocalDate.now().toString(),
                pageCount = pageCount
            )
            dao.insertPdf(pdf)
            activePdfId.value = pdf.id
        }
    }

    // Settings Functions
    fun updateSettings(darkMode: Boolean, dailyGoalHours: Float, focusDurationMinutes: Int, breakDurationMinutes: Int, alarmSoundEnabled: Boolean) {
        viewModelScope.launch {
            val updated = SettingsEntity(
                darkMode = darkMode,
                dailyGoalHours = dailyGoalHours,
                focusDurationMinutes = focusDurationMinutes,
                breakDurationMinutes = breakDurationMinutes,
                alarmSoundEnabled = alarmSoundEnabled
            )
            dao.saveSettings(updated)
        }
    }

    // Profile Login / Logout Functions
    fun login(email: String, name: String, studentId: String?, gradeLevel: String?) {
        viewModelScope.launch {
            val user = UserProfileEntity(
                id = "usr-${System.currentTimeMillis()}",
                name = name.ifBlank { email.substringBefore("@").uppercase() },
                email = email,
                studentId = studentId ?: "STU-88219",
                gradeLevel = gradeLevel ?: "Computer Science",
                avatarUrl = "https://api.dicebear.com/7.x/bottts/svg?seed=$email",
                isLoggedIn = true
            )
            dao.saveUserProfile(user)
        }
    }

    fun logout() {
        viewModelScope.launch {
            dao.deleteUserProfile()
        }
    }

    // Clear All Local Data
    fun clearAllData() {
        viewModelScope.launch {
            dao.clearAllTasks()
            dao.clearAllSessions()
            dao.clearAllAlarms()
            dao.clearAllPdfs()
            activePdfId.value = null
        }
    }

    // Calculations & Statistics (mimicking the original App's logic)
    fun calculateStreakDays(): Int {
        val currentSessions = sessions.value
        if (currentSessions.isEmpty()) return 0
        var streak = 0
        val now = java.time.LocalDate.now()

        for (i in 0 until 365) {
            val checkDate = now.minusDays(i.toLong()).toString()
            val hasSession = currentSessions.any { it.timestamp == checkDate && it.type == "focus" }
            if (hasSession) {
                streak++
            } else if (i == 0) {
                continue
            } else {
                break
            }
        }
        return streak
    }
}
