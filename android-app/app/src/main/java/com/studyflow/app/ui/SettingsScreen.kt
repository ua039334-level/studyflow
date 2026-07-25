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

@Composable
fun SettingsScreen(viewModel: MainViewModel) {
    val settings by viewModel.settings.collectAsState()

    val darkMode = settings?.darkMode ?: false
    val dailyGoal = settings?.dailyGoalHours ?: 3.5f
    val focusDur = settings?.focusDurationMinutes ?: 25
    val breakDur = settings?.breakDurationMinutes ?: 5
    val sound = settings?.alarmSoundEnabled ?: true

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
            .padding(16.dp)
    ) {
        Text("App Preferences", fontSize = 24.sp, color = Color.White, fontWeight = FontWeight.Black)
        Text("Customize StudyFlow defaults & manage local storage.", fontSize = 12.sp, color = Color.Gray)

        Spacer(modifier = Modifier.height(24.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                // Dark Mode Preference
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("Appearance Mode", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text("Switch dark / light theme", color = Color.Gray, fontSize = 11.sp)
                    }

                    Switch(
                        checked = darkMode,
                        onCheckedChange = {
                            viewModel.updateSettings(it, dailyGoal, focusDur, breakDur, sound)
                        }
                    )
                }

                Divider(color = Color(0xFF1E293B))

                // Daily Goal Preference
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("Daily Study Goal", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text("Target focus hours per day", color = Color.Gray, fontSize = 11.sp)
                    }

                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Button(
                            onClick = {
                                if (dailyGoal > 0.5f) {
                                    viewModel.updateSettings(darkMode, dailyGoal - 0.5f, focusDur, breakDur, sound)
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B)),
                            contentPadding = PaddingValues(0.dp),
                            modifier = Modifier.size(36.dp)
                        ) {
                            Text("-", color = Color.White, fontWeight = FontWeight.Bold)
                        }
                        Text("$dailyGoal hrs", color = Color.White, modifier = Modifier.padding(horizontal = 8.dp), fontWeight = FontWeight.Bold)
                        Button(
                            onClick = {
                                viewModel.updateSettings(darkMode, dailyGoal + 0.5f, focusDur, breakDur, sound)
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B)),
                            contentPadding = PaddingValues(0.dp),
                            modifier = Modifier.size(36.dp)
                        ) {
                            Text("+", color = Color.White, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                Divider(color = Color(0xFF1E293B))

                // Clear All Data
                Column {
                    Text("Saved Data", color = Color(0xFFF43F5E), fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("Clear saved tasks, sessions, alarms & notes", color = Color.Gray, fontSize = 11.sp)
                    Spacer(modifier = Modifier.height(12.dp))
                    Button(
                        onClick = { viewModel.clearAllData() },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE11D48)),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Clear All Data", color = Color.White, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}
