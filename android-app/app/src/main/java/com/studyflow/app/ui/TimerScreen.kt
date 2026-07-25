package com.studyflow.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.studyflow.app.viewmodel.MainViewModel
import kotlinx.coroutines.delay
import java.time.LocalDate

@Composable
fun TimerScreen(viewModel: MainViewModel) {
    val subjects by viewModel.subjects.collectAsState()
    val tasks by viewModel.tasks.collectAsState()
    val settings by viewModel.settings.collectAsState()

    var mode by remember { mutableStateOf("focus") } // "focus" | "break"
    var selectedSubjectId by remember { mutableStateOf("") }
    var selectedTaskId by remember { mutableStateOf("") }

    val focusMinutes = settings?.focusDurationMinutes ?: 25
    val breakMinutes = settings?.breakDurationMinutes ?: 5

    var timeLeftSeconds by remember { mutableStateOf(focusMinutes * 60) }
    var isRunning by remember { mutableStateOf(false) }
    var completedSessionsCount by remember { mutableStateOf(0) }

    // Sync durations when setting changes or mode changes
    LaunchedEffect(settings, mode) {
        if (!isRunning) {
            timeLeftSeconds = if (mode == "focus") focusMinutes * 60 else breakMinutes * 60
        }
    }

    // Selected Subject initialization
    LaunchedEffect(subjects) {
        if (selectedSubjectId.isEmpty() && subjects.isNotEmpty()) {
            selectedSubjectId = subjects.first().id
        }
    }

    // Timer countdown loop
    LaunchedEffect(isRunning) {
        while (isRunning && timeLeftSeconds > 0) {
            delay(1000)
            timeLeftSeconds--
        }
        if (isRunning && timeLeftSeconds == 0) {
            isRunning = false
            if (mode == "focus") {
                viewModel.logSession(
                    subjectId = selectedSubjectId,
                    taskId = selectedTaskId.ifEmpty { null },
                    durationMinutes = focusMinutes,
                    timestamp = LocalDate.now().toString(),
                    type = "focus"
                )
                completedSessionsCount++
                mode = "break"
                timeLeftSeconds = breakMinutes * 60
            } else {
                mode = "focus"
                timeLeftSeconds = focusMinutes * 60
            }
        }
    }

    val formatTime = { seconds: Int ->
        val m = seconds / 60
        val s = seconds % 60
        val mStr = if (m < 10) "0$m" else "$m"
        val sStr = if (s < 10) "0$s" else "$s"
        "$mStr:$sStr"
    }

    val progressPercent = if (mode == "focus") {
        ((focusMinutes * 60 - timeLeftSeconds) / (focusMinutes * 60.0f)).coerceIn(0f, 1f)
    } else {
        ((breakMinutes * 60 - timeLeftSeconds) / (breakMinutes * 60.0f)).coerceIn(0f, 1f)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Pomodoro Study Timer", fontSize = 24.sp, color = Color.White, fontWeight = FontWeight.Black)
        Text("Boost focus with regular intervals and track sessions.", fontSize = 12.sp, color = Color.Gray)

        Spacer(modifier = Modifier.height(24.dp))

        // Mode selector
        Row(
            modifier = Modifier
                .width(300.dp)
                .background(Color(0xFF0F172A), RoundedCornerShape(16.dp))
                .padding(4.dp)
        ) {
            Button(
                onClick = {
                    isRunning = false
                    mode = "focus"
                    timeLeftSeconds = focusMinutes * 60
                },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (mode == "focus") Color(0xFF0EA5E9) else Color.Transparent
                ),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Focus ($focusMinutes m)", color = if (mode == "focus") Color.Black else Color.Gray)
            }
            Button(
                onClick = {
                    isRunning = false
                    mode = "break"
                    timeLeftSeconds = breakMinutes * 60
                },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (mode == "break") Color(0xFF10B981) else Color.Transparent
                ),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Break ($breakMinutes m)", color = if (mode == "break") Color.Black else Color.Gray)
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Huge Clock Display
                Text(
                    text = formatTime(timeLeftSeconds),
                    fontSize = 72.sp,
                    color = if (mode == "focus") Color(0xFF0EA5E9) else Color(0xFF10B981),
                    fontWeight = FontWeight.Black
                )

                Spacer(modifier = Modifier.height(8.dp))

                LinearProgressIndicator(
                    progress = progressPercent,
                    modifier = Modifier
                        .fillMaxWidth(0.8f)
                        .height(8.dp),
                    color = if (mode == "focus") Color(0xFF0EA5E9) else Color(0xFF10B981),
                    trackColor = Color(0xFF1E293B)
                )

                Spacer(modifier = Modifier.height(24.dp))

                // Play/Pause & Reset buttons
                Row(
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Button(
                        onClick = { isRunning = !isRunning },
                        colors = ButtonDefaults.buttonColors(containerColor = if (mode == "focus") Color(0xFF0EA5E9) else Color(0xFF10B981)),
                        shape = RoundedCornerShape(16.dp)
                    ) {
                        Text(if (isRunning) "Pause" else "Start Timer", color = Color.Black, fontWeight = FontWeight.Bold)
                    }

                    Button(
                        onClick = {
                            isRunning = false
                            timeLeftSeconds = if (mode == "focus") focusMinutes * 60 else breakMinutes * 60
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B)),
                        shape = RoundedCornerShape(16.dp)
                    ) {
                        Text("Reset", color = Color.White)
                    }
                }

                Spacer(modifier = Modifier.height(24.dp))

                // Log details
                Divider(color = Color(0xFF1E293B))
                Spacer(modifier = Modifier.height(16.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("Sessions Completed Today:", fontSize = 12.sp, color = Color.Gray)
                    Text("$completedSessionsCount", fontSize = 12.sp, color = Color(0xFF0EA5E9), fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
