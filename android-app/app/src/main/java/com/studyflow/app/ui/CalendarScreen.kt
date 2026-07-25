package com.studyflow.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import java.time.LocalDate

@Composable
fun CalendarScreen(viewModel: MainViewModel) {
    val tasks by viewModel.tasks.collectAsState()
    val sessions by viewModel.sessions.collectAsState()
    val subjects by viewModel.subjects.collectAsState()

    var selectedDateStr by remember { mutableStateOf(LocalDate.now().toString()) }

    val dayTasks = tasks.filter { it.dueDate == selectedDateStr }
    val daySessions = sessions.filter { it.timestamp == selectedDateStr }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
            .padding(16.dp)
    ) {
        Text("Study Calendar", fontSize = 24.sp, color = Color.White, fontWeight = FontWeight.Black)
        Text("Track homework dues & focus logs by date.", fontSize = 12.sp, color = Color.Gray)

        Spacer(modifier = Modifier.height(16.dp))

        // Quick Horizontal Date Selector (Last 5 days & Next 5 days)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            val dates = listOf(
                LocalDate.now().minusDays(2),
                LocalDate.now().minusDays(1),
                LocalDate.now(),
                LocalDate.now().plusDays(1),
                LocalDate.now().plusDays(2)
            )

            dates.forEach { date ->
                val dateStr = date.toString()
                val isSelected = dateStr == selectedDateStr
                val isToday = dateStr == LocalDate.now().toString()

                Card(
                    modifier = Modifier
                        .weight(1f)
                        .clickable { selectedDateStr = dateStr },
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = when {
                            isSelected -> Color(0xFF0EA5E9)
                            isToday -> Color(0xFF312E81)
                            else -> Color(0xFF0F172A)
                        }
                    )
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(8.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = date.dayOfWeek.toString().substring(0, 3),
                            fontSize = 11.sp,
                            color = if (isSelected) Color.Black else Color.Gray,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "${date.dayOfMonth}",
                            fontSize = 15.sp,
                            color = if (isSelected) Color.Black else Color.White,
                            fontWeight = FontWeight.ExtraBold
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        Text("AGENDA FOR $selectedDateStr", fontSize = 11.sp, color = Color.Gray, fontWeight = FontWeight.Bold)

        Spacer(modifier = Modifier.height(12.dp))

        // Tasks section
        Text("Scheduled Tasks (${dayTasks.size})", fontSize = 14.sp, color = Color.White, fontWeight = FontWeight.Bold)
        if (dayTasks.isEmpty()) {
            Text("No tasks scheduled for this day.", color = Color.Gray, fontSize = 12.sp, modifier = Modifier.padding(vertical = 8.dp))
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 160.dp)
                    .padding(vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                items(dayTasks) { task ->
                    val subj = subjects.find { it.id == task.subjectId }
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(task.title, color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                            if (subj != null) {
                                Text(subj.name, color = Color(0xFF38BDF8), fontSize = 10.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Focus logs section
        Text("Focus Study Logs (${daySessions.size})", fontSize = 14.sp, color = Color.White, fontWeight = FontWeight.Bold)
        if (daySessions.isEmpty()) {
            Text("No focus logs on this day.", color = Color.Gray, fontSize = 12.sp, modifier = Modifier.padding(vertical = 8.dp))
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .padding(vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                items(daySessions) { log ->
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Focus Session", color = Color.LightGray, fontSize = 13.sp)
                            Text("${log.durationMinutes} minutes", color = Color(0xFF10B981), fontSize = 13.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }
}
