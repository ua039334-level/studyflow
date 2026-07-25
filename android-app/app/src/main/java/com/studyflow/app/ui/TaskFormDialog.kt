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
import java.time.LocalDate

@Composable
fun TaskFormDialog(
    viewModel: MainViewModel,
    onClose: () -> Unit
) {
    val subjects by viewModel.subjects.collectAsState()

    var title by remember { mutableStateOf("") }
    var selectedSubjectId by remember { mutableStateOf("") }
    var priority by remember { mutableStateOf("Medium") }
    var dueDate by remember { mutableStateOf(LocalDate.now().toString()) }

    LaunchedEffect(subjects) {
        if (selectedSubjectId.isEmpty() && subjects.isNotEmpty()) {
            selectedSubjectId = subjects.first().id
        }
    }

    AlertDialog(
        onDismissRequest = onClose,
        title = { Text("Schedule New Study Task", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = Color.White) },
        text = {
            Column(
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                TextField(
                    value = title,
                    onValueChange = { title = it },
                    placeholder = { Text("Task title (e.g. Calculus HW)") },
                    modifier = Modifier.fillMaxWidth(),
                    colors = TextFieldDefaults.colors(
                        focusedContainerColor = Color(0xFF1E293B),
                        unfocusedContainerColor = Color(0xFF1E293B)
                    )
                )

                Text("Priority Level", fontSize = 12.sp, color = Color.LightGray, fontWeight = FontWeight.Bold)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf("Low", "Medium", "High").forEach { pr ->
                        Button(
                            onClick = { priority = pr },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (priority == pr) Color(0xFF0EA5E9) else Color(0xFF1E293B)
                            )
                        ) {
                            Text(pr, fontSize = 11.sp, color = if (priority == pr) Color.Black else Color.White)
                        }
                    }
                }

                Text("Due Date (YYYY-MM-DD)", fontSize = 12.sp, color = Color.LightGray, fontWeight = FontWeight.Bold)
                TextField(
                    value = dueDate,
                    onValueChange = { dueDate = it },
                    modifier = Modifier.fillMaxWidth(),
                    colors = TextFieldDefaults.colors(
                        focusedContainerColor = Color(0xFF1E293B),
                        unfocusedContainerColor = Color(0xFF1E293B)
                    )
                )
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (title.isNotBlank()) {
                        viewModel.saveTask(
                            id = null,
                            title = title.trim(),
                            subjectId = selectedSubjectId,
                            dueDate = dueDate.trim(),
                            dueTime = null,
                            priority = priority,
                            estimatedHours = 1,
                            estimatedMinutes = 0,
                            completed = false,
                            completedAt = null
                        )
                        onClose()
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0EA5E9))
            ) {
                Text("Add Task", color = Color.Black, fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            Button(
                onClick = onClose,
                colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent)
            ) {
                Text("Cancel", color = Color.LightGray)
            }
        },
        containerColor = Color(0xFF0F172A),
        shape = RoundedCornerShape(16.dp)
    )
}
