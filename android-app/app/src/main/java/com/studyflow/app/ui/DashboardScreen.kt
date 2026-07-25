package com.studyflow.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.studyflow.app.data.SubjectEntity
import com.studyflow.app.data.TaskEntity
import com.studyflow.app.viewmodel.MainViewModel
import java.time.LocalDate

val MOTIVATIONAL_QUOTES = listOf(
    Pair("Success isn't always about greatness. It's about consistency. Consistent hard work leads to success.", "Dwayne Johnson"),
    Pair("The secret of getting ahead is getting started.", "Mark Twain"),
    Pair("Live as if you were to die tomorrow. Learn as if you were to live forever.", "Mahatma Gandhi"),
    Pair("It always seems impossible until it's done.", "Nelson Mandela"),
    Pair("Small daily improvements over time lead to stunning results.", "Robin Sharma"),
    Pair("Focus on being productive instead of busy.", "Tim Ferriss")
)

@Composable
fun DashboardScreen(
    viewModel: MainViewModel,
    onNavigate: (String) -> Unit,
    onOpenAddTask: () -> Unit
) {
    val tasks by viewModel.tasks.collectAsState()
    val sessions by viewModel.sessions.collectAsState()
    val settings by viewModel.settings.collectAsState()
    val subjects by viewModel.subjects.collectAsState()
    val streakDays = viewModel.calculateStreakDays()

    val todayStr = LocalDate.now().toString()
    val todayTasks = tasks.filter { it.dueDate == todayStr }
    val completedTodayTasks = todayTasks.filter { it.completed }.size

    var quoteIndex by remember { mutableStateOf(0) }
    val currentQuote = MOTIVATIONAL_QUOTES[quoteIndex % MOTIVATIONAL_QUOTES.size]

    // Weekly focus calculation
    val weeklySessions = sessions.filter {
        val sDate = LocalDate.parse(it.timestamp)
        sDate.isAfter(LocalDate.now().minusDays(7)) && it.type == "focus"
    }
    val weeklyMinutes = weeklySessions.sumOf { it.durationMinutes }
    val weeklyHours = String.format("%.1f", weeklyMinutes / 60.0f)
    val dailyGoal = settings?.dailyGoalHours ?: 3.5f
    val weeklyGoalHours = dailyGoal * 7f
    val progressPercent = if (weeklyGoalHours > 0) {
        ((weeklyMinutes / 60.0f) / weeklyGoalHours * 100).toInt().coerceIn(0, 100)
    } else 0

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617)) // Slate 950
            .padding(16.dp)
    ) {
        // Welcome Header
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A)) // Slate 900
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = LocalDate.now().toString(),
                    fontSize = 12.sp,
                    color = Color(0xFF38BDF8), // Sky 400
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Welcome back, Student! 👋",
                    fontSize = 22.sp,
                    color = Color.White,
                    fontWeight = FontWeight.ExtraBold
                )
                Text(
                    text = "You have ${todayTasks.filter { !it.completed }.size} tasks due today. Stay focused!",
                    fontSize = 13.sp,
                    color = Color.LightGray,
                    modifier = Modifier.padding(top = 4.dp)
                )

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 16.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = onOpenAddTask,
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0EA5E9)), // Sky 500
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Add Task", color = Color(0xFF020617), fontWeight = FontWeight.Bold)
                    }
                    Button(
                        onClick = { onNavigate("timer") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B)), // Slate 800
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Timer", color = Color.White)
                    }
                    Button(
                        onClick = { onNavigate("ai-tutor") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF312E81)), // Indigo 900
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("AI Tutor", color = Color(0xFFC7D2FE))
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Quotes Banner
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "\"${currentQuote.first}\"",
                        fontSize = 13.sp,
                        color = Color.White,
                        fontWeight = FontWeight.Medium
                    )
                    Text(
                        text = "— ${currentQuote.second}",
                        fontSize = 11.sp,
                        color = Color(0xFF38BDF8),
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(top = 2.dp)
                    )
                }
                IconButton(onClick = { quoteIndex++ }) {
                    Icon(imageVector = Icons.Default.Refresh, contentDescription = "Next Quote", tint = Color.LightGray)
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Metrics Grid
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Tasks Card
            Card(
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("TASKS DUE TODAY", fontSize = 10.sp, color = Color.Gray, fontWeight = FontWeight.Bold)
                    Text("${todayTasks.size}", fontSize = 24.sp, color = Color.White, fontWeight = FontWeight.Black)
                    Text("($completedTodayTasks done)", fontSize = 11.sp, color = Color(0xFF10B981))
                }
            }

            // Streak Card
            Card(
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("STUDY STREAK", fontSize = 10.sp, color = Color.Gray, fontWeight = FontWeight.Bold)
                    Text("$streakDays Days", fontSize = 24.sp, color = Color(0xFFF59E0B), fontWeight = FontWeight.Black)
                    Text("Keep flowing!", fontSize = 11.sp, color = Color.LightGray)
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Weekly Goal Progress Card
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Weekly Goal Progress", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("$progressPercent% Complete", color = Color(0xFF38BDF8), fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                }
                LinearProgressIndicator(
                    progress = progressPercent / 100.0f,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 12.dp)
                        .height(8.dp),
                    color = Color(0xFF38BDF8),
                    trackColor = Color(0xFF1E293B)
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("$weeklyHours Hours Logged", fontSize = 11.sp, color = Color.Gray)
                    Text("Target: $weeklyGoalHours Hours / Week", fontSize = 11.sp, color = Color.Gray)
                }
            }
        }
    }
}
