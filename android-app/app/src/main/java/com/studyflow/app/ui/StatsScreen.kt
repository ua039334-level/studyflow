package com.studyflow.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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

@Composable
fun StatsScreen(viewModel: MainViewModel) {
    val sessions by viewModel.sessions.collectAsState()
    val tasks by viewModel.tasks.collectAsState()

    val totalTasks = tasks.size
    val completedTasks = tasks.filter { it.completed }.size
    val completionRate = if (totalTasks > 0) (completedTasks * 100) / totalTasks else 0

    val focusSessions = sessions.filter { it.type == "focus" }
    val totalFocusMinutes = focusSessions.sumOf { it.durationMinutes }
    val totalFocusHours = String.format("%.1f", totalFocusMinutes / 60.0f)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
            .padding(16.dp)
    ) {
        Text("Study Analytics", fontSize = 24.sp, color = Color.White, fontWeight = FontWeight.Black)
        Text("Review focus durations & course task analytics.", fontSize = 12.sp, color = Color.Gray)

        Spacer(modifier = Modifier.height(24.dp))

        // Cards Grid
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Card(
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("COMPLETION RATE", fontSize = 10.sp, color = Color.Gray, fontWeight = FontWeight.Bold)
                    Text("$completionRate%", fontSize = 28.sp, color = Color(0xFF10B981), fontWeight = FontWeight.Black)
                    Text("$completedTasks of $totalTasks done", fontSize = 11.sp, color = Color.LightGray)
                }
            }

            Card(
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("TOTAL TIME FOCUS", fontSize = 10.sp, color = Color.Gray, fontWeight = FontWeight.Bold)
                    Text("$totalFocusHours hrs", fontSize = 28.sp, color = Color(0xFF0EA5E9), fontWeight = FontWeight.Black)
                    Text("${focusSessions.size} logged sessions", fontSize = 11.sp, color = Color.LightGray)
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        Text("RECENT STUDY SESSIONS LOG", fontSize = 11.sp, color = Color.Gray, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(10.dp))

        if (focusSessions.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                contentAlignment = Alignment.Center
            ) {
                Text("No study sessions logged yet.", color = Color.Gray, fontSize = 14.sp)
            }
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(focusSessions.reversed()) { log ->
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text("Focus Session completed", fontSize = 13.sp, color = Color.White, fontWeight = FontWeight.Bold)
                                Text("Date: ${log.timestamp}", fontSize = 11.sp, color = Color.Gray)
                            }
                            Text("+${log.durationMinutes} mins", fontSize = 14.sp, color = Color(0xFF10B981), fontWeight = FontWeight.Black)
                        }
                    }
                }
            }
        }
    }
}
