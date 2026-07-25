package com.studyflow.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.studyflow.app.data.TaskEntity
import com.studyflow.app.viewmodel.MainViewModel

@Composable
fun TasksScreen(
    viewModel: MainViewModel,
    onAddTask: () -> Unit
) {
    val tasks by viewModel.tasks.collectAsState()
    val subjects by viewModel.subjects.collectAsState()

    var selectedFilterSubjectId by remember { mutableStateOf<String?>(null) }

    val filteredTasks = tasks.filter {
        selectedFilterSubjectId == null || it.subjectId == selectedFilterSubjectId
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text("Study Tasks", fontSize = 24.sp, color = Color.White, fontWeight = FontWeight.Black)
                Text("Manage study homework & assignments.", fontSize = 12.sp, color = Color.Gray)
            }

            IconButton(
                onClick = onAddTask,
                colors = IconButtonDefaults.iconButtonColors(containerColor = Color(0xFF0EA5E9))
            ) {
                Icon(imageVector = Icons.Default.Add, contentDescription = "Add Task", tint = Color(0xFF020617))
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Subjects Horizontal Filter
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Button(
                onClick = { selectedFilterSubjectId = null },
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (selectedFilterSubjectId == null) Color(0xFF0EA5E9) else Color(0xFF1E293B)
                ),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("All", color = if (selectedFilterSubjectId == null) Color.Black else Color.White)
            }

            subjects.forEach { subj ->
                Button(
                    onClick = { selectedFilterSubjectId = subj.id },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (selectedFilterSubjectId == subj.id) Color(0xFF0EA5E9) else Color(0xFF1E293B)
                    ),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text(subj.name, color = if (selectedFilterSubjectId == subj.id) Color.Black else Color.White)
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        if (filteredTasks.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                contentAlignment = Alignment.Center
            ) {
                Text("No tasks found. Create a task to get started!", color = Color.Gray, fontSize = 14.sp)
            }
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(filteredTasks) { task ->
                    val subject = subjects.find { it.id == task.subjectId }
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.weight(1f)
                            ) {
                                Checkbox(
                                    checked = task.completed,
                                    onCheckedChange = { viewModel.toggleTask(task.id) }
                                )

                                Column(modifier = Modifier.padding(start = 8.dp)) {
                                    Text(
                                        text = task.title,
                                        fontSize = 14.sp,
                                        color = if (task.completed) Color.Gray else Color.White,
                                        fontWeight = FontWeight.Bold,
                                        textDecoration = if (task.completed) TextDecoration.LineThrough else TextDecoration.None
                                    )
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        modifier = Modifier.padding(top = 2.dp)
                                    ) {
                                        if (subject != null) {
                                            Text(
                                                text = subject.name,
                                                fontSize = 10.sp,
                                                color = Color(0xFF38BDF8),
                                                fontWeight = FontWeight.Bold
                                            )
                                        }
                                        Text(
                                            text = "Due: ${task.dueDate}",
                                            fontSize = 10.sp,
                                            color = Color.LightGray
                                        )
                                    }
                                }
                            }

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    text = task.priority,
                                    fontSize = 11.sp,
                                    color = when (task.priority) {
                                        "High" -> Color(0xFFF43F5E)
                                        "Medium" -> Color(0xFFF59E0B)
                                        else -> Color(0xFF10B981)
                                    },
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(end = 8.dp)
                                )

                                IconButton(onClick = { viewModel.deleteTask(task.id) }) {
                                    Icon(imageVector = Icons.Default.Delete, contentDescription = "Delete", tint = Color.Gray)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
