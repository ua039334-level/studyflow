package com.studyflow.app

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.studyflow.app.ui.*
import com.studyflow.app.viewmodel.MainViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudyFlowApp() {
    val viewModel: MainViewModel = viewModel()
    val currentTab by viewModel.currentTab.collectAsState()

    var showAddTaskDialog by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "StudyFlow",
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Black,
                            color = Color.White
                        )
                        Box(
                            modifier = Modifier
                                .background(Color(0xFF0EA5E9).copy(alpha = 0.2f), RoundedCornerShape(8.dp))
                                .padding(horizontal = 6.dp, vertical = 2.dp)
                        ) {
                            Text(
                                text = "NATIVE",
                                fontSize = 10.sp,
                                color = Color(0xFF38BDF8),
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color(0xFF0F172A)
                )
            )
        },
        bottomBar = {
            NavigationBar(
                containerColor = Color(0xFF0F172A),
                tonalElevation = 8.dp
            ) {
                NavigationBarItem(
                    selected = currentTab == "dashboard",
                    onClick = { viewModel.currentTab.value = "dashboard" },
                    icon = { Icon(imageVector = Icons.Default.Home, contentDescription = "Dashboard") },
                    label = { Text("Dashboard", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF0EA5E9),
                        selectedTextColor = Color(0xFF0EA5E9),
                        unselectedIconColor = Color.Gray,
                        unselectedTextColor = Color.Gray,
                        indicatorColor = Color.Transparent
                    )
                )

                NavigationBarItem(
                    selected = currentTab == "tasks",
                    onClick = { viewModel.currentTab.value = "tasks" },
                    icon = { Icon(imageVector = Icons.Default.List, contentDescription = "Tasks") },
                    label = { Text("Tasks", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF0EA5E9),
                        selectedTextColor = Color(0xFF0EA5E9),
                        unselectedIconColor = Color.Gray,
                        unselectedTextColor = Color.Gray,
                        indicatorColor = Color.Transparent
                    )
                )

                NavigationBarItem(
                    selected = currentTab == "timer",
                    onClick = { viewModel.currentTab.value = "timer" },
                    icon = { Icon(imageVector = Icons.Default.PlayArrow, contentDescription = "Timer") },
                    label = { Text("Timer", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF0EA5E9),
                        selectedTextColor = Color(0xFF0EA5E9),
                        unselectedIconColor = Color.Gray,
                        unselectedTextColor = Color.Gray,
                        indicatorColor = Color.Transparent
                    )
                )

                NavigationBarItem(
                    selected = currentTab == "ai-tutor",
                    onClick = { viewModel.currentTab.value = "ai-tutor" },
                    icon = { Icon(imageVector = Icons.Default.Star, contentDescription = "AI Tutor") },
                    label = { Text("AI Tutor", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF0EA5E9),
                        selectedTextColor = Color(0xFF0EA5E9),
                        unselectedIconColor = Color.Gray,
                        unselectedTextColor = Color.Gray,
                        indicatorColor = Color.Transparent
                    )
                )

                NavigationBarItem(
                    selected = currentTab == "more",
                    onClick = { viewModel.currentTab.value = "more" },
                    icon = { Icon(imageVector = Icons.Default.Menu, contentDescription = "More") },
                    label = { Text("More", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF0EA5E9),
                        selectedTextColor = Color(0xFF0EA5E9),
                        unselectedIconColor = Color.Gray,
                        unselectedTextColor = Color.Gray,
                        indicatorColor = Color.Transparent
                    )
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(Color(0xFF020617))
        ) {
            when (currentTab) {
                "dashboard" -> DashboardScreen(
                    viewModel = viewModel,
                    onNavigate = { tab -> viewModel.currentTab.value = tab },
                    onOpenAddTask = { showAddTaskDialog = true }
                )
                "tasks" -> TasksScreen(
                    viewModel = viewModel,
                    onAddTask = { showAddTaskDialog = true }
                )
                "timer" -> TimerScreen(viewModel = viewModel)
                "ai-tutor" -> AITutorScreen(viewModel = viewModel)
                "more" -> MoreOptionsContainer(viewModel = viewModel)
                // Navigation fallback tabs
                "alarms" -> AlarmsScreen(viewModel = viewModel)
                "subjects" -> SubjectsScreen(viewModel = viewModel)
                "calendar" -> CalendarScreen(viewModel = viewModel)
                "stats" -> StatsScreen(viewModel = viewModel)
                "settings" -> SettingsScreen(viewModel = viewModel)
            }

            if (showAddTaskDialog) {
                TaskFormDialog(
                    viewModel = viewModel,
                    onClose = { showAddTaskDialog = false }
                )
            }
        }
    }
}

@Composable
fun MoreOptionsContainer(viewModel: MainViewModel) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("More Features", fontSize = 24.sp, color = Color.White, fontWeight = FontWeight.Black)
        Text("Navigate to additional study productivity utilities.", fontSize = 12.sp, color = Color.Gray)

        Spacer(modifier = Modifier.height(12.dp))

        listOf(
            Triple("alarms", "Alarms & Reminders", "Set custom sound or snooze alerts"),
            Triple("subjects", "Subjects Manager", "Create study modules or delete ones"),
            Triple("calendar", "Study Calendar", "Agenda layout of daily homework dues"),
            Triple("stats", "Study Analytics", "Review completion charts & logs"),
            Triple("settings", "App Preferences", "Configure dark appearance & goals")
        ).forEach { item ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(72.dp),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A)),
                onClick = { viewModel.currentTab.value = item.first }
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(12.dp),
                    verticalArrangement = Arrangement.Center
                ) {
                    Text(item.second, fontWeight = FontWeight.Bold, color = Color.White, fontSize = 14.sp)
                    Text(item.third, color = Color.Gray, fontSize = 11.sp)
                }
            }
        }
    }
}
