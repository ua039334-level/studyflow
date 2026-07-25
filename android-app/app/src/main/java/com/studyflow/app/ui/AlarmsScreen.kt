package com.studyflow.app.ui

import androidx.compose.foundation.background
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.studyflow.app.viewmodel.MainViewModel

@Composable
fun AlarmsScreen(viewModel: MainViewModel) {
    val alarms by viewModel.alarms.collectAsState()

    var showAddForm by remember { mutableStateOf(false) }
    var label by remember { mutableStateOf("") }
    var time by remember { mutableStateOf("08:00") }
    var repeat by remember { mutableStateOf("Daily") }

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
                Text("Study Alarms", fontSize = 24.sp, color = Color.White, fontWeight = FontWeight.Black)
                Text("Set alarms and reminders to keep study routine.", fontSize = 12.sp, color = Color.Gray)
            }

            IconButton(
                onClick = { showAddForm = !showAddForm },
                colors = IconButtonDefaults.iconButtonColors(containerColor = Color(0xFF0EA5E9))
            ) {
                Icon(imageVector = Icons.Default.Add, contentDescription = "Toggle Add Form", tint = Color.Black)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        if (showAddForm) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("CREATE NEW STUDY ALARM", fontSize = 11.sp, color = Color.Gray, fontWeight = FontWeight.Bold)

                    TextField(
                        value = label,
                        onValueChange = { label = it },
                        placeholder = { Text("Alarm Label (e.g. Science Review)") },
                        modifier = Modifier.fillMaxWidth(),
                        colors = TextFieldDefaults.colors(
                            focusedContainerColor = Color(0xFF1E293B),
                            unfocusedContainerColor = Color(0xFF1E293B)
                        )
                    )

                    TextField(
                        value = time,
                        onValueChange = { time = it },
                        placeholder = { Text("Time (e.g. 08:30)") },
                        modifier = Modifier.fillMaxWidth(),
                        colors = TextFieldDefaults.colors(
                            focusedContainerColor = Color(0xFF1E293B),
                            unfocusedContainerColor = Color(0xFF1E293B)
                        )
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf("Once", "Daily", "Weekdays").forEach { r ->
                            Button(
                                onClick = { repeat = r },
                                modifier = Modifier.weight(1f),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (repeat == r) Color(0xFF0EA5E9) else Color(0xFF1E293B)
                                )
                            ) {
                                Text(r, fontSize = 11.sp, color = if (repeat == r) Color.Black else Color.White)
                            }
                        }
                    }

                    Button(
                        onClick = {
                            if (label.isNotBlank() && time.isNotBlank()) {
                                viewModel.addAlarm(label.trim(), time.trim(), repeat)
                                label = ""
                                time = "08:00"
                                repeat = "Daily"
                                showAddForm = false
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0EA5E9)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Save Alarm", color = Color.Black, fontWeight = FontWeight.Bold)
                    }
                }
            }
            Spacer(modifier = Modifier.height(16.dp))
        }

        if (alarms.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                contentAlignment = Alignment.Center
            ) {
                Text("No study alarms set yet.", color = Color.Gray, fontSize = 14.sp)
            }
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(alarms) { alarm ->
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
                                Text(alarm.time, fontSize = 20.sp, color = Color.White, fontWeight = FontWeight.Black)
                                Text(alarm.label, fontSize = 13.sp, color = Color.LightGray, fontWeight = FontWeight.Bold)
                                Text("Repeat: ${alarm.repeat}", fontSize = 11.sp, color = Color.Gray)
                            }

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Switch(
                                    checked = alarm.enabled,
                                    onCheckedChange = { viewModel.toggleAlarm(alarm.id) }
                                )

                                Spacer(modifier = Modifier.width(8.dp))

                                IconButton(onClick = { viewModel.deleteAlarm(alarm.id) }) {
                                    Icon(imageVector = Icons.Default.Delete, contentDescription = "Delete Alarm", tint = Color.Gray)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
